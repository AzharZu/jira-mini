// Placeholder test file for CI demo only.

function fakeTest() {
  return true;
}

if (!fakeTest()) {
  throw new Error("Dummy test failed");
}
