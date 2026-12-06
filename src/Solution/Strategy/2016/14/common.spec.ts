import { expect, use } from 'chai';
import sinon from 'sinon';

import sinonChai from 'sinon-chai';
use(sinonChai);
import {
    findFirstLetterWithStreakOrLonger,
    hasStreakOrLongerForLetter,
    rangeContainsStreakOrLongerForLetter,
    StringCharacterizerFiniteStateMachineA,
    StringCharacterizerFiniteStateMachineFactoryA,
    StringCharacterizerFiniteStateMachineCollectionA,
    StringCharacterizerFiniteStateMachineCollectionInterface,
    StringCharacterizerFiniteStateMachineInterface,
    findFirstLetterWithStreakOrLongerType,
    rangeContainsStreakOrLongerForLetterType,
    generateKey,
    getFirstLetterWithStreakOrLonger,
    getKeyByIndexOrGenerateMemoized,
    generateHashStretched,
    hashFunction,
    getHashFunctionMemoized,
} from './common.js';

describe('Solution 201614', () => {
    describe('Common', () => {
        describe('StringCharacterizerFiniteStateMachineA', () => {
            it('reports done only when advanced to bounds', () => {
                const bound = 5;
                const sut = new StringCharacterizerFiniteStateMachineA(
                    'a'.repeat(bound),
                );
                const boundMinusOne = bound - 1;
                for (let i = 0; i < boundMinusOne; i++) {
                    sut.advance();
                    expect(
                        sut.isDone(),
                        'sut should not be done until bounds reached',
                    ).to.be.false;
                }
                sut.advance();
                expect(sut.isDone(), 'sut should be done when bounds reached')
                    .to.be.true;
            });
            it('reports the longest streak for letters', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const sut = new StringCharacterizerFiniteStateMachineA(subject);
                while (!sut.isDone()) {
                    sut.advance();
                }
                expect(sut.getLongestStreakForLetter('a')).to.equal(3);
                expect(sut.getLongestStreakForLetter('b')).to.equal(6);
                expect(sut.getLongestStreakForLetter('c')).to.equal(5);
                expect(sut.getLongestStreakForLetter('d')).to.equal(0);
            });
            it('reports all letters with streak or longer', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const sut = new StringCharacterizerFiniteStateMachineA(subject);
                while (!sut.isDone()) {
                    sut.advance();
                }
                const letters = sut.getLettersWithStreakOrLonger(4);
                expect(letters.findIndex((val) => val === 'a')).to.equal(-1);
                expect(letters.findIndex((val) => val === 'b')).to.not.equal(
                    -1,
                );
                expect(letters.findIndex((val) => val === 'c')).to.not.equal(
                    -1,
                );
                expect(letters.findIndex((val) => val === 'd')).to.equal(-1);
            });
        });
        describe('StringCharacterizerFiniteStateMachineCollectionA', () => {
            it('gets expected value at index', () => {
                const salt = 'abc';
                const sut =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        salt,
                        hashFunction,
                        new StringCharacterizerFiniteStateMachineFactoryA(),
                    );
                expect(sut.getValueAtIndex(0).getSubject()).to.equal(
                    '577571be4de9dcce85a041ba0410f29f',
                );
                expect(sut.getValueAtIndex(1).getSubject()).to.equal(
                    '23734cd52ad4a4fb877d8a1e26e5df5f',
                );
                expect(sut.getValueAtIndex(2).getSubject()).to.equal(
                    '63872b5565b2179bd72ea9c339192543',
                );
            });
        });
        describe('hasStreakOrLongerForLetter', () => {
            it('answers true when longer streak present', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(hasStreakOrLongerForLetter(fsm, 'b', 4)).to.be.true;
            });
            it('answers true when exact streak present', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(hasStreakOrLongerForLetter(fsm, 'c', 4)).to.be.true;
            });
            it('answers false when only lesser streak present', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(hasStreakOrLongerForLetter(fsm, 'c', 6)).to.be.false;
            });
            it('answers false when no streak present', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(hasStreakOrLongerForLetter(fsm, 'e', 5)).to.be.false;
            });
            it('answers true for different letter even after exhausted twice', () => {
                const subject = 'bbaaabbbcccaacccccaaabbbbbb';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(hasStreakOrLongerForLetter(fsm, 'b', 5)).to.be.true;
                expect(hasStreakOrLongerForLetter(fsm, 'b', 5)).to.be.true;
                expect(hasStreakOrLongerForLetter(fsm, 'c', 4)).to.be.true;
            });
        });
        describe('rangeContainsStreakOrLongerForLetter', () => {
            it('answers true when range contains exact streak', () => {
                const salt = 'abc';
                const factory =
                    new StringCharacterizerFiniteStateMachineFactoryA();
                const manager =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        salt,
                        hashFunction,
                        factory,
                    );
                expect(
                    rangeContainsStreakOrLongerForLetter(manager, 0, 4, '5', 2),
                ).to.be.true;
            });
            it('answers true when range contains longer streak', () => {
                const salt = 'abc';
                const factory =
                    new StringCharacterizerFiniteStateMachineFactoryA();
                const manager =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        salt,
                        hashFunction,
                        factory,
                    );
                expect(
                    rangeContainsStreakOrLongerForLetter(manager, 0, 4, '7', 1),
                ).to.be.true;
            });
            it('answers false when range only contains shorter streak', () => {
                const salt = 'abc';
                const factory =
                    new StringCharacterizerFiniteStateMachineFactoryA();
                const manager =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        salt,
                        hashFunction,
                        factory,
                    );
                expect(
                    rangeContainsStreakOrLongerForLetter(manager, 0, 4, '7', 3),
                ).to.be.false;
            });
            it('answers false when range only contains no streak', () => {
                const salt = 'abc';
                const factory =
                    new StringCharacterizerFiniteStateMachineFactoryA();
                const manager =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        salt,
                        hashFunction,
                        factory,
                    );
                expect(
                    rangeContainsStreakOrLongerForLetter(manager, 0, 4, 'k', 1),
                ).to.be.false;
            });
            it('answers true when the startIndex is 40, the endIndex is 1041, target letter is e, and minimum streak is 5', () => {
                const salt = 'abc';
                const factory =
                    new StringCharacterizerFiniteStateMachineFactoryA();
                const manager =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        salt,
                        hashFunction,
                        factory,
                    );
                expect(
                    rangeContainsStreakOrLongerForLetter(
                        manager,
                        40,
                        1041,
                        'e',
                        5,
                    ),
                ).to.be.true;
            });
        });
        describe('getFirstLetterWithStreakOrLonger', () => {
            it('returns null if not advanced enough', () => {
                const subject = 'daaac';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                for (let i = 0; i < 3; i++) {
                    fsm.advance();
                }
                expect(getFirstLetterWithStreakOrLonger(fsm, 3)).to.equal(null);
            });
            it('returns letter if letter with more than streak and not yet advanced', () => {
                const subject = 'daaaac';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                for (let i = 0; i < 4; i++) {
                    fsm.advance();
                }
                expect(getFirstLetterWithStreakOrLonger(fsm, 3)).to.equal('a');
            });
            it('returns letter if letter with more than streak and advanced past', () => {
                const subject = 'daaaac';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                for (let i = 0; i < 6; i++) {
                    fsm.advance();
                }
                expect(getFirstLetterWithStreakOrLonger(fsm, 3)).to.equal('a');
            });
        });
        describe('findFirstLetterWithStreakOrLonger', () => {
            it('returns null if no letter with streak or longer', () => {
                const subject = 'asdfasdfasdfaaa';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(findFirstLetterWithStreakOrLonger(fsm, 4)).to.be.null;
            });
            it('returns letter if letter with exact streak', () => {
                const subject = 'asdfasdfasddddfaa';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(findFirstLetterWithStreakOrLonger(fsm, 4)).to.equal('d');
            });
            it('returns letter if longer streak', () => {
                const subject = 'asdfasdfasddddddddfaa';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(findFirstLetterWithStreakOrLonger(fsm, 4)).to.equal('d');
            });
            it('returns letter e if subject is 347dac6ee8eeea4652c7476d0f97bee5 and constraint is 3', () => {
                const subject = '347dac6ee8eeea4652c7476d0f97bee5';
                const fsm = new StringCharacterizerFiniteStateMachineA(subject);
                expect(findFirstLetterWithStreakOrLonger(fsm, 10)).to.equal(
                    null,
                );
                expect(findFirstLetterWithStreakOrLonger(fsm, 3)).to.equal('e');
            });
        });
        describe('generateKey', () => {
            it('returns value when match found first time', () => {
                const subject = 'aaafdafd';
                class StringCharacterizerFiniteStateMachineMock implements StringCharacterizerFiniteStateMachineInterface {
                    getLettersWithStreakOrLonger(streak: number): string[] {
                        return ['a'];
                    }
                    getLongestStreakForLetter(letter: string): number {
                        return 3;
                    }
                    getSubject(): string {
                        return subject;
                    }
                    isDone(): boolean {
                        return false;
                    }
                    advance(): void {}
                }
                class StringCharacterizerFiniteStateMachineCollectionMock implements StringCharacterizerFiniteStateMachineCollectionInterface {
                    getValueAtIndex(
                        index: number,
                    ): StringCharacterizerFiniteStateMachineInterface {
                        return new StringCharacterizerFiniteStateMachineMock();
                    }
                }
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionMock();
                const findFirstLetterWithStreakOrLongerMock: findFirstLetterWithStreakOrLongerType =
                    (
                        stringCharacterizerFiniteStateMachine: StringCharacterizerFiniteStateMachineInterface,
                        streakMinimum?: number,
                    ) => 'a';
                const rangeContainsStreakOrLongerForLetterMock: rangeContainsStreakOrLongerForLetterType =
                    (
                        stringCharacterizerFiniteStateMachineCollection: StringCharacterizerFiniteStateMachineCollectionInterface,
                        startIndex: number,
                        exclusiveEndIndex: number,
                        targetLetter: string,
                        streakMinimum: number,
                    ) => {
                        return true;
                    };
                const sut = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLongerMock,
                    rangeContainsStreakOrLongerForLetterMock,
                    0,
                    3,
                    3,
                    1000,
                );
                const result = sut.next();
                expect(result.value.subject).to.equal(subject);
                expect(result.value.index).to.equal(0);
            });
            it('returns value when no streak or longer found on first try', () => {
                const subject = 'aaafdafd';
                class StringCharacterizerFiniteStateMachineMock implements StringCharacterizerFiniteStateMachineInterface {
                    getLettersWithStreakOrLonger(streak: number): string[] {
                        return ['a'];
                    }
                    getLongestStreakForLetter(letter: string): number {
                        return 3;
                    }
                    getSubject(): string {
                        return subject;
                    }
                    isDone(): boolean {
                        return false;
                    }
                    advance(): void {}
                }
                class StringCharacterizerFiniteStateMachineCollectionMock implements StringCharacterizerFiniteStateMachineCollectionInterface {
                    getValueAtIndex(
                        index: number,
                    ): StringCharacterizerFiniteStateMachineInterface {
                        return new StringCharacterizerFiniteStateMachineMock();
                    }
                }
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionMock();

                const findFirstLetterWithStreakOrLongerMock = sinon.stub();
                findFirstLetterWithStreakOrLongerMock
                    .onFirstCall()
                    .returns(null);
                findFirstLetterWithStreakOrLongerMock
                    .onSecondCall()
                    .returns('a');
                const rangeContainsStreakOrLongerForLetterMock: rangeContainsStreakOrLongerForLetterType =
                    (
                        stringCharacterizerFiniteStateMachineCollection: StringCharacterizerFiniteStateMachineCollectionInterface,
                        startIndex: number,
                        exclusiveEndIndex: number,
                        targetLetter: string,
                        streakMinimum: number,
                    ) => {
                        return true;
                    };
                const sut = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLongerMock,
                    rangeContainsStreakOrLongerForLetterMock,
                    0,
                    3,
                    3,
                    1000,
                );
                const result = sut.next();
                expect(findFirstLetterWithStreakOrLongerMock).to.have.callCount(
                    2,
                );
                expect(result.value.subject).to.equal(subject);
                expect(result.value.index).to.equal(1);
            });
            it('returns value when no dependent found on first try', () => {
                const subject = 'aaafdafd';
                class StringCharacterizerFiniteStateMachineMock implements StringCharacterizerFiniteStateMachineInterface {
                    getLettersWithStreakOrLonger(streak: number): string[] {
                        return ['a'];
                    }
                    getLongestStreakForLetter(letter: string): number {
                        return 3;
                    }
                    getSubject(): string {
                        return subject;
                    }
                    isDone(): boolean {
                        return false;
                    }
                    advance(): void {}
                }
                class StringCharacterizerFiniteStateMachineCollectionMock implements StringCharacterizerFiniteStateMachineCollectionInterface {
                    getValueAtIndex(
                        index: number,
                    ): StringCharacterizerFiniteStateMachineInterface {
                        return new StringCharacterizerFiniteStateMachineMock();
                    }
                }
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionMock();

                const findFirstLetterWithStreakOrLongerMock = sinon.stub();
                findFirstLetterWithStreakOrLongerMock
                    .onFirstCall()
                    .returns(null);
                findFirstLetterWithStreakOrLongerMock
                    .onSecondCall()
                    .returns('a');
                findFirstLetterWithStreakOrLongerMock
                    .onThirdCall()
                    .returns('a');
                const rangeContainsStreakOrLongerForLetterMock = sinon.stub();
                rangeContainsStreakOrLongerForLetterMock
                    .onFirstCall()
                    .returns(false);
                rangeContainsStreakOrLongerForLetterMock
                    .onSecondCall()
                    .returns(true);

                const sut = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLongerMock,
                    rangeContainsStreakOrLongerForLetterMock,
                    0,
                    3,
                    3,
                    1000,
                );
                const result = sut.next();
                expect(
                    rangeContainsStreakOrLongerForLetterMock,
                ).to.have.callCount(2);
                expect(findFirstLetterWithStreakOrLongerMock).to.have.callCount(
                    3,
                );
                expect(result.value.subject).to.equal(subject);
                expect(result.value.index).to.equal(2);
            });
            it('returns value on index 39 when salt is abc', () => {
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        'abc',
                        hashFunction,
                        new StringCharacterizerFiniteStateMachineFactoryA(),
                    );
                const findFirstLetterWithStreakOrLongerSpy = sinon.spy(
                    findFirstLetterWithStreakOrLonger,
                );
                const sut = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLongerSpy,
                    rangeContainsStreakOrLongerForLetter,
                    0,
                    3,
                    5,
                    1000,
                );
                const result = sut.next();
                expect(findFirstLetterWithStreakOrLongerSpy).to.have.callCount(
                    40,
                );
            });
            it('returns value on index 92 when salt is abc', () => {
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        'abc',
                        hashFunction,
                        new StringCharacterizerFiniteStateMachineFactoryA(),
                    );
                const findFirstLetterWithStreakOrLongerSpy = sinon.spy(
                    findFirstLetterWithStreakOrLonger,
                );
                const sut = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLongerSpy,
                    rangeContainsStreakOrLongerForLetter,
                    0,
                    3,
                    5,
                    1000,
                );
                sut.next();
                const result = sut.next();
                expect(findFirstLetterWithStreakOrLongerSpy).to.have.callCount(
                    93,
                );
            });
        });
        describe('getKeyByIndexOrGenerateMemoized', () => {
            it('returns first key when salt is abc', () => {
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        'abc',
                        hashFunction,
                        new StringCharacterizerFiniteStateMachineFactoryA(),
                    );
                const keyGenerator = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLonger,
                    rangeContainsStreakOrLongerForLetter,
                    0,
                    3,
                    5,
                    1000,
                );
                const sut = getKeyByIndexOrGenerateMemoized(keyGenerator);
                expect(sut(0)).to.not.be.empty;
                expect(sut(0).subject).to.equal(
                    '347dac6ee8eeea4652c7476d0f97bee5',
                );
                expect(sut(0).index).to.equal(39);
            });
            it('returns second key when salt is abc', () => {
                const collection: StringCharacterizerFiniteStateMachineCollectionInterface =
                    new StringCharacterizerFiniteStateMachineCollectionA(
                        'abc',
                        hashFunction,
                        new StringCharacterizerFiniteStateMachineFactoryA(),
                    );
                const keyGenerator = generateKey(
                    collection,
                    findFirstLetterWithStreakOrLonger,
                    rangeContainsStreakOrLongerForLetter,
                    0,
                    3,
                    5,
                    1000,
                );
                const sut = getKeyByIndexOrGenerateMemoized(keyGenerator);
                expect(sut(1)).to.not.be.empty;
                expect(sut(1).subject).to.equal(
                    'ae2e85dd75d63e916a525df95e999ea0',
                );
                expect(sut(1).index).to.equal(92);
            });
        });
        describe('generateHashStretched', () => {
            it('returns 577571be4de9dcce85a041ba0410f29f when given abc0 and stretch 0', () => {
                const sut = generateHashStretched(getHashFunctionMemoized());
                const result = sut('abc0', 0);
                expect(result).to.equal('577571be4de9dcce85a041ba0410f29f');
            });
            it('returns eec80a0c92dc8a0777c619d9bb51e910 when given abc0 and stretch 1', () => {
                const sut = generateHashStretched(getHashFunctionMemoized());
                const result = sut('abc0', 1);
                expect(result).to.equal('eec80a0c92dc8a0777c619d9bb51e910');
            });
            it('returns 16062ce768787384c81fe17a7a60c7e3 when given abc0 and stretch 2', () => {
                const sut = generateHashStretched(getHashFunctionMemoized());
                const result = sut('abc0', 2);
                expect(result).to.equal('16062ce768787384c81fe17a7a60c7e3');
            });
        });
    });
});
