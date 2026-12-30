// cart, favorite, personal, and order placement all observe/mutate the same
// authenticated customer's shared snapshot. A FIFO is per session generation,
// NOT per request type or newest-issued sequence.
export const PERSONAL_CANCELLED = Symbol('personal-session-cancelled');

export function createPersonalQueue(getToken) {
  let active = null;
  function invalidate() { active = null; }
  function enqueue(work) {
    const owner = getToken();
    if (!owner) { invalidate(); return Promise.resolve(PERSONAL_CANCELLED); }
    if (!active || active.owner !== owner) active = { owner, tail: Promise.resolve() };
    const session = active;
    const lease = {
      owner,
      valid: () => active === session && getToken() === owner,
      expired: () => active === session && !getToken(),
    };
    const run = async () => {
      if (!lease.valid()) return PERSONAL_CANCELLED;
      try {
        const result = await work(lease);
        return lease.valid() ? result : PERSONAL_CANCELLED;
      } catch (error) {
        if (lease.valid() || lease.expired()) throw error;
        return PERSONAL_CANCELLED;
      }
    };
    const result = session.tail.then(run, run);
    // Failed operations must not poison subsequent intentional clicks.
    session.tail = result.then(() => undefined, () => undefined);
    return result;
  }
  return {enqueue, invalidate};
}

// The backend accepts a positive delta of ONE, negative down to -999, or zero
// (delete). Product detail can request a multi-item bundle in a single click.
export function cartDeltaSteps(delta) {
  if (!Number.isSafeInteger(delta) || delta < -999 || delta > 999) throw Error('购物车数量无效');
  return delta > 1 ? Array(delta).fill(1) : [delta];
}
