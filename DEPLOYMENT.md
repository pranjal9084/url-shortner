# Phase 1 — Deploy Linklytics on AWS EC2 from Windows

Use one dedicated Ubuntu instance. Nginx serves React and forwards API requests and eight-character codes to Java 17. MySQL stores the data on the instance disk. An SSH tunnel encrypts browser traffic and limits access to your computer. Copied links work only through the tunnel. Public sharing requires a stable public origin and HTTPS later.

## 1. Check costs before launching

Open AWS Billing and Cost Management. Check your plan, available credits, expiration date and Free Tier usage. Under Budgets, create a zero-spend budget with your email and confirm notifications. Alerts can arrive late and do not cap spending.

AWS lists up to six months or credit exhaustion for the Free Plan, whichever comes first. Confirm the current offer in your account. Paid plans can incur charges for compute, EBS storage, public IPv4 and traffic. If you require zero charges and cannot confirm coverage, stop before launching.

[AWS EC2 eligibility](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html) · [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html) · [Public IPv4 pricing](https://aws.amazon.com/vpc/pricing/)

## 2. Launch one EC2 instance

1. Select Mumbai (ap-south-1) or a nearby region with eligible capacity. Open EC2 → Instances → Launch instances. Name it linklytics-lab.
2. Select Canonical Ubuntu Server 24.04 LTS, 64-bit x86, without paid add-ons. Choose t3.small (2 GiB) only if marked eligible and covered by your credits. A 1 GiB instance may run out of memory with Java and MySQL together.
3. Create an RSA key pair named linklytics and download linklytics.pem. Keep it outside the repository, for example in Downloads. Never upload this private key.
4. Use a default VPC public subnet with auto-assigned public IPv4 enabled. Create a security group allowing only inbound TCP 22 (SSH) from My IP. Leave outbound access enabled for package installation. Keep HTTP, HTTPS, 8080 and 3306 closed.
5. Use a 15 GiB encrypted gp3 root disk. Review Delete on termination, which will erase the lab database on termination. For T3 choose Standard CPU credits if available to avoid surplus credit charges.
6. Review the resource estimate, launch one instance, wait for status checks and copy the public IPv4 address.

## 3. Prepare the upload in Windows PowerShell

Open PowerShell in the project root. The current build is already in target/linklytics.tgz. Skip this build block if using that archive. To rebuild, install JDK 17 and Node.js 22 LTS with npm. Clear any VITE_BACKEND_URL override in frontend/.env* and your shell so production uses the browser origin.

```powershell
Remove-Item Env:VITE_BACKEND_URL -ErrorAction SilentlyContinue
npm.cmd --prefix frontend ci
if ($LASTEXITCODE) { throw "npm install failed" }
npm.cmd --prefix frontend run build
if ($LASTEXITCODE) { throw "Frontend build failed" }
.\mvnw.cmd -DskipTests package
if ($LASTEXITCODE) { throw "Backend build failed" }
Copy-Item target/url-shortner-sb-0.0.1-SNAPSHOT.jar target/app.jar
tar.exe -czf target/linklytics.tgz deploy -C target app.jar -C ../frontend dist
tar.exe -tzf target/linklytics.tgz
```

Expect app.jar, deploy and dist. The existing Spring context test needs a running MySQL database and environment variables. To run it separately, follow the local README with a disposable database and run ` .\mvnw.cmd test `. Rotate any previous hardcoded credentials wherever they were used. The EC2 setup generates fresh secrets and starts with an empty database.

## 4. Upload and connect

In PowerShell replace the example address and adjust the key path. Windows needs the OpenSSH Client optional feature. Compare the first SSH host fingerprint with the instance system log in EC2 → Actions → Monitor and troubleshoot → Get system log before accepting it.

```powershell
$key = "$HOME\Downloads\linklytics.pem"
$ip = "203.0.113.10"
scp -i "$key" .\target\linklytics.tgz "ubuntu@${ip}:~/linklytics.tgz"
ssh -i "$key" -o ExitOnForwardFailure=yes -L 127.0.0.1:9000:127.0.0.1:80 "ubuntu@$ip"
```

## 5. Install and start on Ubuntu

Run these commands at the remote ubuntu prompt, one at a time. Stop if a command fails.

```bash
mkdir -p ~/release
cd ~/release
tar -xzf ~/linklytics.tgz
sudo bash deploy/setup.sh
sudo bash deploy/deploy.sh
```

Setup installs Java, MySQL and Nginx, creates a database-scoped MySQL user and writes root-only /etc/linklytics.env. Keep that file private. The Spring service reads it on startup. Deploy replaces Ubuntu's default Nginx site, checks Nginx syntax, enables both services on boot and waits up to two minutes for a protected API response.

## 6. Verify the deployment

Leave SSH connected. On Ubuntu run the following.

```bash
systemctl is-active mysql nginx linklytics
curl -I http://127.0.0.1/register
curl -i http://127.0.0.1/api/urls/myurls
```

Expect three active services, HTTP 200 for registration and 401 or 403 for the unauthenticated API. On Windows open [http://localhost:9000](http://localhost:9000) using exactly that hostname and port.

1. Register a test account, log in and refresh /dashboard. The page should reload.
2. Shorten https://example.com and copy the generated link. It should begin with http://localhost:9000/ and end in eight characters.
3. Open it in a private window. Confirm the redirect and refresh the dashboard to check the click count.
4. Run `sudo systemctl restart linklytics`, wait for startup and verify the link still works. Type `exit` to close the tunnel. Reconnect with the SSH command whenever needed.

## 7. Troubleshoot or update

- SSH timeout — confirm the current public IPv4, instance status and your current My IP rule for port 22.
- Connection refused on localhost — keep the SSH session open and check that port 9000 is available. Use localhost in the browser to match FRONTEND_URL.
- 502 or failed readiness check — run `sudo journalctl -u linklytics -n 80 --no-pager`, `sudo nginx -t`, `free -h` and `sudo systemctl status mysql`. Check /etc/linklytics.env locally on EC2 without posting its contents.
- Login requests go to port 8080 — remove any Vite override and rebuild. Vite reads its environment during build.
- For updates, repeat the build and upload. Extract the new archive in a fresh directory and run only `sudo bash deploy/deploy.sh` there. Back up important data first because Hibernate updates the schema at startup.
- Before public sharing, configure a stable HTTPS host, TLS termination and public Nginx listener, update FRONTEND_URL and restart the service. Keep the Java and MySQL ports private. Links created with localhost will still point to localhost.

## 8. Stop or clean up

Closing SSH leaves EC2 running. In EC2 → Instances → Instance state, stop the instance between sessions. Storage can still cost money. After starting again, update $ip with the new public address and reconnect. No upload is needed.

When finished, export any data you want to keep before terminating. Check EBS volumes, snapshots, allocated Elastic IPs and Billing for remaining resources or charges. [AWS stop/start behavior](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html)
