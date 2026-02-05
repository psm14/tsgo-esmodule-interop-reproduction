// CommonJS module with named exports
const helper = function (value) {
  return value * 2;
};

const format = function (value) {
  return `Value: ${value}`;
};

module.exports = {
  helper,
  format,
};
