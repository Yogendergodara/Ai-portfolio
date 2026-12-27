// "Used in N projects": how many projects list a skill in their `stack`. Only the stack is counted, so the number
// says nothing the project pages do not. A version after the name still counts ("Python 3.11" for "Python",
// "YOLO11" for "YOLO"); "Java" does not match "JavaScript". "A/B" skills match either name.
export function usedIn(skill: string, stacks: string[][]): number {
  const names = skill.toLowerCase().split("/");
  const is = (entry: string) =>
    names.some(
      (name) =>
        entry === name || (entry.startsWith(name) && /^[ \d]/.test(entry.slice(name.length))),
    );
  return stacks.filter((stack) => stack.some((entry) => is(entry.toLowerCase()))).length;
}
