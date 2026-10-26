const crypto = require('crypto');

class Database {
  constructor() {
    this.users = [
      {
        id: 'usr_01',
        name: 'Jordan Smith',
        email: 'JordanSmith@gmail.com',
        role: 'student',
        passwordHash: '$2a$10$e8QzV.g2f49g8uXv2.8f0e/80w0r9m0.x0.0x0.0x0.0x0'
      },
      {
        id: 'usr_adm_01',
        name: 'Alex Morgan',
        email: 'AlexMorgan@usiu.ac.ke',
        role: 'admin',
        passwordHash: '$2a$10$e8QzV.g2f49g8uXv2.8f0e/80w0r9m0.x0.0x0.0x0.0x0'
      }
    ];

    this.items = [
      {
        id: 'CF-2026-1836',
        title: 'Silver key ring',
        category: 'Keys & access',
        status: 'Found',
        location: 'Campus Recreation',
        dateFound: '2026-09-28',
        publicDescription: 'Set of 3 keys with a blue tag.',
        // Hidden verification trait encrypted at rest
        hiddenTraitEncrypted: this.encryptSecret('Blue tag says "Room 204"'),
        reporterId: 'usr_01'
      },
      {
        id: 'CF-2026-1047',
        title: 'Black wireless headphones',
        category: 'Electronics',
        status: 'Found',
        location: 'Student Union',
        dateFound: '2026-10-24',
        publicDescription: 'Over-ear noise cancelling headphones.',
        hiddenTraitEncrypted: this.encryptSecret('Scratch on left cup, named Jordan WH'),
        reporterId: 'usr_01'
      }
    ];

    this.claims = [
      {
        id: 'CL-1047',
        itemId: 'CF-2026-1047',
        claimantId: 'usr_01',
        claimantName: 'Jordan Smith',
        submittedAnswer: 'Small white scratch on the left ear cup; device name Jordan WH',
        matchScore: 0.92,
        status: 'Pending Review',
        createdAt: new Date().toISOString()
      }
    ];

    this.auditLogs = [];
  }

  encryptSecret(text) {
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.alloc(32, 'a'), Buffer.alloc(16, 0));
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  logEvent(userId, action, details) {
    this.auditLogs.push({
      timestamp: new Date().toISOString(),
      userId,
      action,
      details
    });
  }
}

module.exports = new Database();