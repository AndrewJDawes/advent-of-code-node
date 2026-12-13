# advent-of-code-node

## Todo

### 201614a and 201614b

- Optimize performance of pre-computed hash calculation and also linked list traversal.
- Create a table:
    - ID (PK)
    - Input (hash input)
    - Output (hash output)
    - ChildId (next node)
- Use recursive CTE queries

```sql
WITH RECURSIVE chain AS (
    -- Starting node
    SELECT
        id,
        next_node_id,
        0 AS depth
    FROM linked_nodes
    WHERE id = 1

    UNION ALL

    -- Follow the pointer
    SELECT
        n.id,
        n.next_node_id,
        c.depth + 1
    FROM linked_nodes n
    INNER JOIN chain c
        ON n.id = c.next_node_id
    WHERE c.depth < 3
)
SELECT *
FROM chain
ORDER BY depth;
```

- As needed, insert items to db and create linked list

```javascript
    let hashMap: Map<string, LinkedHashItemInterface> = new Map();
    return (subject: string, stretch: number) => {
        let hashItem: LinkedHashItemInterface | undefined =
            hashMap.get(subject);
        if (undefined === hashItem) {
            hashItem = new LinkedHashItemA(hashFunction(subject));
            hashMap.set(subject, hashItem);
        }
        for (let i = 0; i < stretch; i++) {
            let nextHashItem: LinkedHashItemInterface | null =
                hashItem.getChild();
            if (null === nextHashItem) {
                const nextHashItemHash = hashFunction(hashItem.getSubject());
                nextHashItem = hashMap.get(nextHashItemHash) ?? null;
                if (null === nextHashItem) {
                    nextHashItem = new LinkedHashItemA(nextHashItemHash);
                    hashMap.set(nextHashItem.getSubject(), nextHashItem);
                }
                hashItem.setChild(nextHashItem);
                nextHashItem.setParent(hashItem);
            }
            hashItem = nextHashItem;
        }
        return hashItem.getSubject();
    };
```

## How to use

- `npm run dev` to watch and rebuild
- Create a class that implements `InterfaceSolutionStrategy` organized inside the `src/Solution/Strategy` directory.
    - These are organized by year and day
- Create a mocha test file adjacent to it, with the same name as the file you created, but with `.spec.ts` extension
    - So if your file was named `34.ts`, name your spec file `34.spec.ts`
- Write your unit tests
- Run `npm run test` and use the `-f` filter to run only your test (by name)
    - Example: `npm run test -- --args  -f '20165b'`
- Add your Solution class to: `FromConfig` factory
- Add the Problem Input data to a config file - such as: `data/config/andrew.json`
- View your results:
    - `cat data/config/andrew.json | node dist/index.js | jq`

### JQ command for specific days

```
jq '[.[] | select(.year == "2016" and .day == "13" and .part == "a")]' data/config/andrew.json | node dist/index.js | jq
```
