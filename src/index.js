function computeGreeting(name) {
  const label = name || "world";
  return "hello, " + label;
}

module.exports = {
  computeGreeting,
};
