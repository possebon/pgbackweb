# Windows Docker Desktop Setup Guide

This guide helps Windows users properly set up PG Back Web with Docker Desktop.

## Common Issue: "lookup postgres on 192.168.65.7:53: no such host"

This error occurs when pgbackweb cannot resolve the PostgreSQL hostname. This is typically a Docker networking configuration issue.

### Root Cause

The error happens when:
1. pgbackweb container tries to connect to PostgreSQL using hostname `postgres`
2. Docker's internal DNS cannot resolve the hostname
3. The containers are not on the same Docker network

### Solution 1: Use Docker Compose (Recommended)

The easiest solution is to use Docker Compose with the configuration from the README:

**Step 1:** Create a file named `docker-compose.yml`:

```yaml
services:
  pgbackweb:
    image: eduardolat/pgbackweb:latest
    ports:
      - "8085:8085"
    volumes:
      - ./backups:/backups
    environment:
      PBW_ENCRYPTION_KEY: "my_secret_key_change_this"
      PBW_POSTGRES_CONN_STRING: "postgresql://postgres:password@postgres:5432/pgbackweb?sslmode=disable"
      TZ: "America/New_York"
    depends_on:
      postgres:
        condition: service_healthy

  postgres:
    image: postgres:17
    environment:
      POSTGRES_USER: postgres
      POSTGRES_DB: pgbackweb
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - ./data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5
```

**Step 2:** Open PowerShell or Command Prompt in the directory containing `docker-compose.yml`

**Step 3:** Run:
```bash
docker compose up -d
```

**Why this works:**
- Docker Compose automatically creates a network for your services
- Both containers are on the same network
- Docker's built-in DNS resolves `postgres` hostname to the postgres container

### Solution 2: Use IP Address Instead of Hostname

If you're running PostgreSQL separately or on the host machine:

**For PostgreSQL on Windows host:**

1. Use `host.docker.internal` instead of `localhost` or `postgres`:
   ```
   PBW_POSTGRES_CONN_STRING: "postgresql://postgres:password@host.docker.internal:5432/pgbackweb?sslmode=disable"
   ```

**For PostgreSQL in another container:**

1. Find the PostgreSQL container's IP:
   ```powershell
   docker inspect <postgres_container_name> | findstr IPAddress
   ```

2. Use the IP address in the connection string:
   ```
   PBW_POSTGRES_CONN_STRING: "postgresql://postgres:password@172.17.0.2:5432/pgbackweb?sslmode=disable"
   ```

### Solution 3: Create Custom Docker Network

If running containers separately:

**Step 1:** Create a network:
```powershell
docker network create pgbackweb-network
```

**Step 2:** Run PostgreSQL on this network:
```powershell
docker run -d `
  --name postgres `
  --network pgbackweb-network `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_DB=pgbackweb `
  -e POSTGRES_PASSWORD=password `
  -p 5432:5432 `
  -v ${PWD}/data:/var/lib/postgresql/data `
  postgres:17
```

**Step 3:** Run pgbackweb on the same network:
```powershell
docker run -d `
  --name pgbackweb `
  --network pgbackweb-network `
  -e PBW_ENCRYPTION_KEY="my_secret_key" `
  -e PBW_POSTGRES_CONN_STRING="postgresql://postgres:password@postgres:5432/pgbackweb?sslmode=disable" `
  -p 8085:8085 `
  -v ${PWD}/backups:/backups `
  eduardolat/pgbackweb:latest
```

## Verification

After starting the containers, verify the connection:

1. **Check container logs:**
   ```powershell
   docker logs pgbackweb
   ```

   You should see:
   ```
   {"level":"INFO","msg":"connected to DB"}
   ```

2. **Access the web interface:**
   - Open browser: http://localhost:8085
   - You should see the login page

3. **Check container networking:**
   ```powershell
   docker network inspect bridge
   ```
   or
   ```powershell
   docker network inspect pgbackweb-network
   ```

## Troubleshooting

### Still getting hostname errors?

1. **Verify both containers are running:**
   ```powershell
   docker ps
   ```

2. **Check they're on the same network:**
   ```powershell
   docker inspect pgbackweb | findstr NetworkMode
   docker inspect postgres | findstr NetworkMode
   ```

3. **Test PostgreSQL connectivity from pgbackweb container:**
   ```powershell
   docker exec pgbackweb ping postgres
   ```

### Connection timeout errors?

1. **Ensure PostgreSQL is accepting connections:**
   ```powershell
   docker exec postgres pg_isready -U postgres
   ```

2. **Check PostgreSQL logs:**
   ```powershell
   docker logs postgres
   ```

3. **Verify firewall isn't blocking:**
   - Windows Defender Firewall might block Docker networking
   - Temporarily disable to test, then configure rules if needed

## Windows-Specific Notes

1. **Line Endings:** If creating docker-compose.yml on Windows, ensure it uses LF (Unix) line endings, not CRLF (Windows). Use a text editor like VS Code and set line ending to LF.

2. **Volume Paths:** Use forward slashes or Windows paths:
   - `./backups:/backups` (relative, works)
   - `C:/Users/YourName/backups:/backups` (absolute, works)
   - Avoid: `C:\Users\YourName\backups:/backups` (backslashes don't work)

3. **PowerShell vs CMD:**
   - PowerShell: Use backticks `` ` `` for line continuation
   - CMD: Use `^` for line continuation

4. **Docker Desktop Settings:**
   - Ensure "Use WSL 2 based engine" is enabled (Settings > General)
   - Allocate sufficient resources (Settings > Resources)

## Need More Help?

- Check the main README: https://github.com/eduardolat/pgbackweb
- Watch the setup video: https://www.youtube.com/watch?v=vf7SLrSO8sw
- Report issues: https://github.com/eduardolat/pgbackweb/issues

---

**Remember:** The most reliable approach for Windows is using Docker Compose as shown in Solution 1.
