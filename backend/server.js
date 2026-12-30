
const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');

const app = express();
const PORT = 3000;

const CONTROLLER_PATH =
    'D:\\Ansible-Server-Manager-VMs\\ansible-controller';

app.use(cors());
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.send('Ansible Server Manager Backend is Running!');
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'Backend is healthy'
    });
});

// Managed servers
app.get('/api/servers', (req, res) => {
    res.json({
        status: 'success',
        servers: [
            {
                id: 1,
                name: 'managed-server-01',
                ip: '192.168.56.11'
            },
            {
                id: 2,
                name: 'managed-server-02',
                ip: '192.168.56.12'
            }
        ]
    });
});

// Trigger disk monitoring through Ansible
app.post('/api/monitor/disk', (req, res) => {
    const command = spawn(
        'vagrant',
        [
            'ssh',
            '-c',
            'cd ~/ansible-server-manager && ansible-playbook -i inventory/hosts.ini playbooks/monitor_disk.yml'
        ],
        {
            cwd: CONTROLLER_PATH,
            windowsHide: true
        }
    );

    let output = '';
    let errorOutput = '';

    command.stdout.on('data', data => {
        output += data.toString();
    });

    command.stderr.on('data', data => {
        errorOutput += data.toString();
    });

    command.on('error', error => {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    });

    command.on('close', code => {
        res.status(code === 0 ? 200 : 500).json({
            status: code === 0 ? 'success' : 'error',
            output,
            error: errorOutput,
            exitCode: code
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
