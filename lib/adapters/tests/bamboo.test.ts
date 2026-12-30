import fs from 'fs';
import os from 'os';
import path from 'path';
import got from 'got';
import bamboo from '../bamboo';

jest.mock('got');
jest.mock('ora', () => () => ({ start: () => ({ succeed: jest.fn(), stop: jest.fn() }) }));
const gotMock = got as unknown as jest.Mock;

it('writes one file for every build', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bamboo-'));
  gotMock.mockImplementation(async (url: string) => ({
    body: JSON.stringify(
      url.endsWith('-latest.json')
        ? { buildNumber: 2 }
        : { results: { result: [{ buildNumber: 1 }, { buildNumber: 2 }] } }
    ),
  }));

  await bamboo(dir, { concurrency: 1, repo: 'PLAN', since: 0, user: 'bamboo.example.com' } as any);

  expect(fs.readdirSync(dir).sort()).toEqual(['1.json', '2.json']);
});
