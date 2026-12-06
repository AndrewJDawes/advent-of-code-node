import { expect } from 'chai';
import StringArray from '../../../../InputFetcher/Service/StringArray.js';
import Solution201614a from './b.js';
describe('Solution201614b', () => {
    describe('solve', () => {
        it('gets the 0th key given salt abc and stretch 2016', async () => {
            const input = new StringArray([
                'abc', // real +123
            ]);
            const solution = await new Solution201614a(input, 0, 2016).solve();
            expect(solution).to.equal('10');
        }).timeout(0);
        // it('gets the 64th key given salt abc and stretch 2016', async () => {
        //     const input = new StringArray([
        //         'abc', // real +123
        //     ]);
        //     const solution = await new Solution201614a(input, 64, 2016).solve();
        //     expect(solution).to.equal('22551');
        // }).timeout(0);
    });
});
