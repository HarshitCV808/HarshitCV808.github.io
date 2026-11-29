// node src/lost.test.mjs
import assert from 'node:assert/strict';
import { guess, segments, seedOf, rng, shown } from './lost.js';

assert.deepEqual(segments('/Deep//lost/page.html?x=1'), ['deep', 'lost', 'page']);
assert.deepEqual(segments('/%E0%A4%B8%E0%A4%AA%E0%A4%A8%E0%A4%BE'), ['सपना']);
assert.deepEqual(segments('/bad%zz'), ['bad%zz']); // broken escape must not throw

assert.equal(guess('/regsiter')?.path, '/register/'); // typo
assert.equal(guess('/my/dream-journal')?.path, '/register/'); // contains a known word
assert.equal(guess('/abuot')?.path, '/about/');
assert.equal(guess('/index.html')?.path, '/');
assert.equal(guess('/xq7zz'), null); // nothing close: no false hint
assert.equal(guess('/'), null);

assert.equal(seedOf('/deep/lost/page'), seedOf('/Deep/lost/page/')); // same room for the same address
assert.notEqual(seedOf('/ghost'), seedOf('/ghosts'));
const r1 = rng(42), r2 = rng(42);
assert.equal(r1(), r2());
assert.ok(r1() >= 0 && r1() < 1);

assert.equal(shown('/a/b/'), '/a/b');
assert.equal(shown('/' + 'x'.repeat(60)).length, 40);
console.log('lost.js ok');
