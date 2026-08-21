// DEVELOPMENT ONLY - run with `pnpm token:dev`.
//
// This mints a signed token carrying a super-admin realm role. It exists to
// exercise protected routes locally and must never be reachable from a
// deployed environment: excluded from the build in tsconfig.build.json, and
// only useful while a private key sits in .env.test.

const { config } = require('dotenv');
const jwt = require('jsonwebtoken');

//read the .env file from envs folder
config({
  path: __dirname + '/../.env.test',
});

//create a token
const token = jwt.sign(
  {
    realm_access: {
      roles: ['superadmin'],
    },
  },
  process.env.JWT_PRIVATE_KEY,
  { expiresIn: '24h', algorithm: 'RS256' },
);

console.log(token);
