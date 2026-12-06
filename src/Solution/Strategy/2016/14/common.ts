import { assert } from 'chai';
import md5 from 'md5';
const MEMOIZE: boolean = true;
export interface StringCharacterizerFiniteStateMachineInterface {
    isDone(): boolean;
    getLongestStreakForLetter(letter: string): number;
    getLettersWithStreakOrLonger(streak: number): string[];
    advance(): void;
    getSubject(): string;
}

export type findFirstLetterWithStreakOrLongerType = (
    stringCharacterizerFiniteStateMachine: StringCharacterizerFiniteStateMachineInterface,
    streakMinimum?: number,
) => string | null;
export type rangeContainsStreakOrLongerForLetterType = (
    stringCharacterizerFiniteStateMachineCollection: StringCharacterizerFiniteStateMachineCollectionInterface,
    startIndex: number,
    exclusiveEndIndex: number,
    targetLetter: string,
    streakMinimum: number,
) => boolean;
export class StringCharacterizerFiniteStateMachineA implements StringCharacterizerFiniteStateMachineInterface {
    protected subject: string;
    protected position: number;
    protected letter: string | null;
    protected currentStreakLength: number;
    protected longestStreakByLetter: Map<string, number>;
    constructor(subject: string) {
        this.subject = subject;
        this.position = 0;
        this.letter = null;
        this.currentStreakLength = 0;
        this.longestStreakByLetter = new Map();
    }
    public isDone(): boolean {
        return this.position >= this.subject.length;
    }
    public getSubject(): string {
        return this.subject;
    }
    public getLongestStreakForLetter(letter: string): number {
        const streak = this.longestStreakByLetter.get(letter);
        return streak === undefined ? 0 : streak;
    }
    public getLettersWithStreakOrLonger(streak: number): string[] {
        const lettersAndStreaks: string[] = [];
        for (const [letter, letterStreak] of this.longestStreakByLetter) {
            if (letterStreak >= streak) {
                lettersAndStreaks.push(letter);
            }
        }
        return lettersAndStreaks;
    }
    public advance(): void {
        if (this.isDone()) {
            return;
        }
        const newLetter = this.subject[this.position];
        if (newLetter === this.letter) {
            this.currentStreakLength++;
            if (
                this.currentStreakLength >
                this.getLongestStreakForLetter(this.letter)
            ) {
                this.longestStreakByLetter.set(
                    this.letter,
                    this.currentStreakLength,
                );
            }
        } else {
            this.letter = newLetter;
            this.currentStreakLength = 1;
        }
        this.position++;
    }
}

export interface StringCharacterizerFiniteStateMachineFactoryInterface {
    fabricate(subject: string): StringCharacterizerFiniteStateMachineInterface;
}

export class StringCharacterizerFiniteStateMachineFactoryA implements StringCharacterizerFiniteStateMachineFactoryInterface {
    fabricate(subject: string): StringCharacterizerFiniteStateMachineInterface {
        return new StringCharacterizerFiniteStateMachineA(subject);
    }
}

export function hashFunction(subject: string) {
    return md5(subject);
}

export function getHashFunctionMemoized(): hashFunctionType {
    const memoized: Map<string, string> = new Map();
    return (subject: string) => {
        let hash: string | undefined = memoized.get(subject);
        if (undefined === hash) {
            hash = hashFunction(subject);
            memoized.set(subject, hash);
        }
        return hash;
    };
}

export type hashFunctionType = (subject: string) => string;

export function generateHashStretched(hashFunction: hashFunctionType) {
    return (subject: string, stretch: number) => {
        let hash = hashFunction(subject);
        for (let i = 0; i < stretch; i++) {
            hash = hashFunction(hash);
        }
        return hash;
    };
    // let hashMap: Map<string, LinkedHashItemInterface> = new Map();
    // return (subject: string, stretch: number) => {
    //     let hashItem: LinkedHashItemInterface | undefined =
    //         hashMap.get(subject);
    //     if (undefined === hashItem) {
    //         hashItem = new LinkedHashItemA(hashFunction(subject));
    //         hashMap.set(subject, hashItem);
    //     }
    //     for (let i = 0; i < stretch; i++) {
    //         let nextHashItem: LinkedHashItemInterface | null =
    //             hashItem.getChild();
    //         if (null === nextHashItem) {
    //             const nextHashItemHash = hashFunction(hashItem.getSubject());
    //             nextHashItem = hashMap.get(nextHashItemHash) ?? null;
    //             if (null === nextHashItem) {
    //                 nextHashItem = new LinkedHashItemA(nextHashItemHash);
    //                 hashMap.set(nextHashItem.getSubject(), nextHashItem);
    //             }
    //             hashItem.setChild(nextHashItem);
    //             nextHashItem.setParent(hashItem);
    //         }
    //         hashItem = nextHashItem;
    //     }
    //     return hashItem.getSubject();
    // };
}

export function gethashFunctionAlwaysStretched(
    hashFunction: hashFunctionType,
    stretch: number,
): hashFunctionType {
    const stretchedHasFunction = generateHashStretched(hashFunction);
    return (subject: string) => {
        return stretchedHasFunction(subject, stretch);
    };
}

/*

TODO:

- Define data type of item which can be in sorted list. Item has to be linked, so contain reference to neighbor.
- Bisecting or BTree indexed lookup to see: Have we ever calculated this key before?
- Use a linked list to traverse until we find derived value we are looking for, or hit end
- Append to linked list (and index) as needed.
*/

export interface LinkedHashItemInterface {
    getSubject(): string;
    getParent(): LinkedHashItemInterface | null;
    getChild(): LinkedHashItemInterface | null;
    setParent(parent: LinkedHashItemInterface): void;
    setChild(child: LinkedHashItemInterface): void;
}

export class LinkedHashItemA implements LinkedHashItemInterface {
    subject: string;
    parent: LinkedHashItemInterface | null;
    child: LinkedHashItemInterface | null;
    constructor(subject: string) {
        this.subject = subject;
        this.parent = null;
        this.child = null;
    }
    public getSubject(): string {
        return this.subject;
    }
    public getParent(): LinkedHashItemInterface | null {
        return this.parent;
    }
    public getChild(): LinkedHashItemInterface | null {
        return this.child;
    }
    public setParent(parent: LinkedHashItemInterface): void {
        this.parent = parent;
    }
    public setChild(child: LinkedHashItemInterface): void {
        this.child = child;
    }
}

export interface StringCharacterizerFiniteStateMachineCollectionInterface {
    getValueAtIndex(
        index: number,
    ): StringCharacterizerFiniteStateMachineInterface;
}
export class StringCharacterizerFiniteStateMachineCollectionA implements StringCharacterizerFiniteStateMachineCollectionInterface {
    salt: string;
    generateHash: hashFunctionType;
    stringCharacterizerFiniteStateMachineFactory: StringCharacterizerFiniteStateMachineFactoryInterface;
    stringCharacterizerFiniteStateMachines: StringCharacterizerFiniteStateMachineInterface[];
    constructor(
        salt: string,
        generateHash: hashFunctionType,
        stringCharacterizerFiniteStateMachineFactory: StringCharacterizerFiniteStateMachineFactoryInterface,
    ) {
        this.salt = salt;
        this.generateHash = generateHash;
        this.stringCharacterizerFiniteStateMachineFactory =
            stringCharacterizerFiniteStateMachineFactory;
        this.stringCharacterizerFiniteStateMachines = [];
    }
    public getValueAtIndex(
        index: number,
    ): StringCharacterizerFiniteStateMachineInterface {
        let fsm: StringCharacterizerFiniteStateMachineInterface | undefined =
            this.stringCharacterizerFiniteStateMachines[index];
        if (undefined === fsm) {
            const hash = this.generateHash(this.salt + index);
            fsm =
                this.stringCharacterizerFiniteStateMachineFactory.fabricate(
                    hash,
                );
            if (MEMOIZE) {
                this.stringCharacterizerFiniteStateMachines[index] = fsm;
            }
        }
        return fsm;
    }
}

export const getFirstLetterWithStreakOrLonger = (
    stringCharacterizerFiniteStateMachine: StringCharacterizerFiniteStateMachineInterface,
    streakMinimum: number = 3,
) => {
    let letter: string | null = null;
    const streaks =
        stringCharacterizerFiniteStateMachine.getLettersWithStreakOrLonger(
            streakMinimum,
        );
    if (streaks.length > 0) {
        const lastItem = streaks.at(-1);
        if (lastItem !== undefined) {
            letter = lastItem;
        }
    }
    return letter;
};

export const findFirstLetterWithStreakOrLonger: findFirstLetterWithStreakOrLongerType =
    (
        stringCharacterizerFiniteStateMachine: StringCharacterizerFiniteStateMachineInterface,
        streakMinimum: number = 3,
    ) => {
        let letter: string | null = null;
        letter = getFirstLetterWithStreakOrLonger(
            stringCharacterizerFiniteStateMachine,
            streakMinimum,
        );
        while (
            letter === null &&
            !stringCharacterizerFiniteStateMachine.isDone()
        ) {
            stringCharacterizerFiniteStateMachine.advance();
            letter = getFirstLetterWithStreakOrLonger(
                stringCharacterizerFiniteStateMachine,
                streakMinimum,
            );
        }
        return letter;
    };

export function hasStreakOrLongerForLetter(
    stringCharacterizerFiniteStateMachine: StringCharacterizerFiniteStateMachineInterface,
    targetLetter: string,
    streakMinimum: number = 5,
) {
    let streak =
        stringCharacterizerFiniteStateMachine.getLongestStreakForLetter(
            targetLetter,
        );
    while (
        streak < streakMinimum &&
        !stringCharacterizerFiniteStateMachine.isDone()
    ) {
        stringCharacterizerFiniteStateMachine.advance();
        streak =
            stringCharacterizerFiniteStateMachine.getLongestStreakForLetter(
                targetLetter,
            );
    }
    return streak >= streakMinimum;
}

export const rangeContainsStreakOrLongerForLetter: rangeContainsStreakOrLongerForLetterType =
    (
        stringCharacterizerFiniteStateMachineCollection: StringCharacterizerFiniteStateMachineCollectionInterface,
        startIndex: number,
        exclusiveEndIndex: number,
        targetLetter: string,
        streakMinimum: number = 5,
    ) => {
        let exists: boolean = false;
        while (false == exists && startIndex < exclusiveEndIndex) {
            const dependentStringCharacterizerFiniteStateMachine =
                stringCharacterizerFiniteStateMachineCollection.getValueAtIndex(
                    startIndex,
                );
            const subject =
                dependentStringCharacterizerFiniteStateMachine.getSubject();
            exists = hasStreakOrLongerForLetter(
                dependentStringCharacterizerFiniteStateMachine,
                targetLetter,
                streakMinimum,
            );
            startIndex++;
        }
        return exists;
    };
type KeyAndMeta = {
    subject: string;
    index: number;
};
export function* generateKey(
    stringCharacterizerFiniteStateMachineCollection: StringCharacterizerFiniteStateMachineCollectionInterface,
    findFirstLetterWithStreakOrLonger: findFirstLetterWithStreakOrLongerType,
    rangeContainsStreakOrLongerForLetter: rangeContainsStreakOrLongerForLetterType,
    startIndex: number = 0,
    targetStreakMinimum: number = 3,
    dependentStreakMinimum: number = 5,
    dependentsConsidered: number = 1000,
): Generator<KeyAndMeta, KeyAndMeta, unknown> {
    while (true) {
        let keyAndMeta: KeyAndMeta | null = null;
        while (null === keyAndMeta) {
            const targetStringCharacterizerFiniteStateMachine =
                stringCharacterizerFiniteStateMachineCollection.getValueAtIndex(
                    startIndex,
                );
            let targetLetter: string | null = findFirstLetterWithStreakOrLonger(
                targetStringCharacterizerFiniteStateMachine,
                targetStreakMinimum,
            );
            const subject =
                targetStringCharacterizerFiniteStateMachine.getSubject();
            if (targetLetter !== null) {
                let dependentFound: boolean = false;
                let dependentStringCharacterizerFiniteStateMachineIndex =
                    startIndex + 1;
                const dependentStringCharacterizerFiniteStateMachineIndexMaxBoundary =
                    dependentStringCharacterizerFiniteStateMachineIndex +
                    dependentsConsidered;
                dependentFound = rangeContainsStreakOrLongerForLetter(
                    stringCharacterizerFiniteStateMachineCollection,
                    dependentStringCharacterizerFiniteStateMachineIndex,
                    dependentStringCharacterizerFiniteStateMachineIndexMaxBoundary,
                    targetLetter,
                    dependentStreakMinimum,
                );
                if (true === dependentFound) {
                    keyAndMeta = {
                        subject:
                            targetStringCharacterizerFiniteStateMachine.getSubject(),
                        index: startIndex,
                    };
                }
            }
            startIndex++;
        }
        yield keyAndMeta;
    }
}
export function getKeyByIndexOrGenerateMemoized(
    keyGenerator: Generator<KeyAndMeta, KeyAndMeta, unknown>,
) {
    const keys: KeyAndMeta[] = [];
    return function (index: number) {
        while (keys.length <= index) {
            keys.push(keyGenerator.next().value);
        }
        return keys[index];
    };
}
