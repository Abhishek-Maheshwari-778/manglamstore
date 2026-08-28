const admin = require('firebase-admin');
admin.initializeApp({
  credential: admin.credential.cert(require('c:/Users/princ/Downloads/clothstore-main/clothstore-main/server/serviceAccountKey.js'))
});
admin.auth().listUsers(100).then(result => {
  console.log(result.users.map(u => ({ email: u.email, name: u.displayName, phone: u.phoneNumber })));
  process.exit(0);
}).catch(console.error);
