# FortiSwitch MAC Address Manager

A web-based application for managing sticky MAC addresses on FortiSwitch devices through FortiGate routers.

## Features

- **Step-by-step workflow** for releasing MAC addresses from FortiSwitch ports
- **Interactive interface** with real-time command logging
- **Port validation** to check for sticky MAC configurations
- **Visual feedback** showing MAC addresses found and released
- **Command history** displaying all FortiOS commands executed

## How It Works

### Workflow

1. **Router Connection**
   - Enter FortiGate router IP address
   - Enter FortiSwitch serial number
   - Connect to the managed switch

2. **Port Selection**
   - Specify the port number to check (e.g., "port1" or "1")
   - Application queries the port configuration

3. **Port Status Check**
   - Displays whether a sticky MAC is configured
   - Shows the MAC address if found
   - Option to release the MAC address

4. **MAC Release**
   - Removes sticky MAC configuration from the port
   - Provides confirmation with released MAC details
   - Reminds user to reboot the switch

## FortiOS Commands Used

The application simulates the following FortiOS command sequence:

```bash
# Connect to FortiGate and access the switch
execute switch-controller get-conn-status <serial-number>
config switch-controller managed-switch
edit <serial-number>

# Check port configuration
config ports
edit <port-number>
show full-configuration | grep sticky

# Release sticky MAC
unset sticky-mac
end
end

# Reboot switch (manual step)
execute switch-controller switch-action reboot <serial-number>
```

## Usage

### Running the Application

1. Open `index.html` in a web browser
2. Follow the on-screen prompts:
   - Enter your FortiGate router IP address
   - Enter the FortiSwitch serial number
   - Specify the port number to check
   - Release MAC address if found

### Port Number Format

You can enter port numbers in either format:
- `port1` (full format)
- `1` (number only - will be converted to "port1")

### Important Notes

⚠️ **This is a simulation tool for demonstration purposes.** 

For production use, you would need to:
- Implement actual SSH/Telnet connection to FortiGate
- Parse real command output from FortiOS
- Handle authentication (username/password)
- Add error handling for network issues
- Implement actual command execution

## Production Implementation

To make this production-ready, you would need:

### Backend Requirements

1. **SSH/Telnet Library**
   - Use Node.js with `ssh2` or `telnet-client` packages
   - Or use Python with `paramiko` or `netmiko` libraries

2. **API Server**
   - Create a backend API to handle FortiGate connections
   - Secure credential management
   - Command execution and output parsing

3. **Security**
   - HTTPS/TLS for web interface
   - Encrypted credential storage
   - Session management
   - Role-based access control

### Example Backend (Node.js)

```javascript
const { Client } = require('ssh2');

function connectToFortiGate(ip, username, password) {
    return new Promise((resolve, reject) => {
        const conn = new Client();
        conn.on('ready', () => {
            resolve(conn);
        }).on('error', (err) => {
            reject(err);
        }).connect({
            host: ip,
            port: 22,
            username: username,
            password: password
        });
    });
}

async function executeCommand(conn, command) {
    return new Promise((resolve, reject) => {
        conn.exec(command, (err, stream) => {
            if (err) reject(err);
            
            let output = '';
            stream.on('data', (data) => {
                output += data.toString();
            }).on('close', () => {
                resolve(output);
            });
        });
    });
}
```

## File Structure

```
fortiswitch-mac-manager/
├── index.html          # Main HTML interface
├── style.css           # Styling and animations
├── script.js           # Application logic
└── README.md           # Documentation
```

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Any modern browser with ES6+ support

## License

This is a demonstration tool. Modify as needed for your environment.

## Disclaimer

This tool simulates FortiSwitch management commands. Always test in a non-production environment first. Ensure you have proper authorization before making changes to network equipment.
