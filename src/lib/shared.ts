/**
 * Lets everyone who asks for the same expensive result at the same moment share one database run.
 *
 * Next's unstable_cache doesn't do this on its own: when its cache is empty (every new build, and after each
 * revalidate), each page that asks starts its own copy. A build renders dozens of pages at once, and each one
 * used to work out the stats for every town again, about 25,000 trainer searches per build, which kept the
 * database busy enough to time builds out and slow the admin page down. With this, each server process runs
 * the work once and every page waiting on it gets the same answer. The answer is kept for a few minutes only,
 * so unstable_cache still decides how fresh the numbers are.
 */
export function shared<T>(load: () => Promise<T>, keepMs = 5 * 60 * 1000): () => Promise<T> {
  let pending: Promise<T> | null = null;
  let at = 0;
  return () => {
    if (!pending || Date.now() - at > keepMs) {
      at = Date.now();
      const p = load();
      pending = p;
      // A failure isn't kept: the next caller tries again.
      p.catch(() => {
        if (pending === p) pending = null;
      });
    }
    return pending;
  };
}
