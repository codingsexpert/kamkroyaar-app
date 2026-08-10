const muhammara = require('muhammara');
const fs = require('fs');

const [,, mode, inputPath, outputPath, password, ownerPassword] = process.argv;

if (!mode || !inputPath || !outputPath) {
  console.error('Usage: node pdf-security-node.js <encrypt|decrypt> <inputPath> <outputPath> [userPassword] [ownerPassword]');
  process.exit(1);
}

try {
  if (mode === 'encrypt') {
    muhammara.recrypt(inputPath, outputPath, {
      userPassword: password || '',
      ownerPassword: ownerPassword || password || '',
      userProtectionFlag: 4
    });
    console.log('ENCRYPT_SUCCESS');
  } else if (mode === 'decrypt') {
    muhammara.recrypt(inputPath, outputPath, {
      password: password || '',
    });
    console.log('DECRYPT_SUCCESS');
  } else {
    console.error('Invalid mode:', mode);
    process.exit(1);
  }
} catch (err) {
  console.error('Muhammara Error:', err.message || err);
  process.exit(1);
}
