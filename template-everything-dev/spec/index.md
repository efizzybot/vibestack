# Counter service

A count that a client moves through the service's API. Counts are whole
numbers, one counter per service.

## Domain

### Counter

A counter holds a **count**. Every event arrives through the API; the
service applies it only when the rules allow.

```quint
const maxCount = 10

type Counter = { count: int }
```

### A counter starts at zero and moves one step at a time

```quint
pure val initial: Counter = { count: 0 }

pure def increment(c: Counter): Counter = { count: c.count + 1 }
pure def decrement(c: Counter): Counter = { count: c.count - 1 }
pure def reset(c: Counter): Counter = { count: 0 }
```

### A count stays between zero and its maximum

```quint
pure def alwaysWithinRange(c: Counter): bool = 0 <= c.count and c.count <= maxCount
```

### Only a counter below its maximum can be incremented, only a positive one decremented, and only a nonzero one reset

```quint
pure def canIncrement(c: Counter): bool = c.count < maxCount
pure def canDecrement(c: Counter): bool = c.count > 0
pure def canReset(c: Counter): bool = c.count != 0
```
