const formData = require('form-data');
const Mailgun = require('mailgun.js');
const mailgun = new Mailgun(formData);
console.log("MAILGUN_DOMAIN =", process.env.MAILGUN_DOMAIN);


const mg = mailgun.client({
  username: 'api',
  key: process.env.MAILGUN_API_KEY,
});

async function sendEmail({ to, subject, text }) {
  return mg.messages.create(process.env.MAILGUN_DOMAIN, {
    from: 'Campus Connect <no-reply@campusconnect.ie>',
    to,
    subject,
    text,
  });
}

module.exports = sendEmail;
