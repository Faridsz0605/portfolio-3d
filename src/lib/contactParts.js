/** Which parts of a message are ready: name, email, message. */
export const contactParts = ({ name, email, message }) => [
  name.trim() !== "",
  /.+@.+\..+/.test(email),
  message.trim() !== "",
];
