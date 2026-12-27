/** Lines of the C++ program, shown next to the animations. A test compares them with the source files. */
export const CODE = {
  split: {
    file: "src/chudnovsky.hpp",
    lines: [
      "if (to - from == 1) return term(from);",
      "std::async(std::launch::async, split, from, middle, threads / 2, true);",
      "mpz_mul(left.q.v, left.q.v, right.q.v);",
      "mpz_sqrt(pi.v, pi.v);",
      "mpz_tdiv_q(pi.v, pi.v, sum.t.v);",
    ],
  },
  search: {
    file: "src/kmp.hpp",
    lines: [
      "while (matched_ > 0 && next != pattern_[matched_]) matched_ = border_[matched_ - 1];",
      "if (next == pattern_[matched_]) ++matched_;",
      "return matched_ == pattern_.size();",
    ],
  },
  calendar: {
    file: "tools/date_index.cpp",
    lines: [
      "const auto key = static_cast<std::uint32_t>(window / nine);",
      "if (!wanted[key]) continue;",
      "wanted[key] = false;",
      "++found;",
    ],
  },
};

const REPOSITORY = "https://github.com/Castle-A/pi_finder_cpp/blob/main/";

/** Fills every <figure data-code="…">. Returns a function that marks one line. */
export function writeCode(name) {
  const box = document.querySelector(`[data-code="${name}"]`);
  const { file, lines } = CODE[name];
  const link = Object.assign(document.createElement("a"), { href: REPOSITORY + file, textContent: file });
  const code = document.createElement("code");
  const rows = lines.map((text) => Object.assign(document.createElement("span"), { textContent: text }));
  code.append(...rows);
  const pre = document.createElement("pre");
  pre.append(code);
  const caption = document.createElement("figcaption");
  caption.append(link);
  box.replaceChildren(caption, pre);
  let now = -1;
  return (line) => {
    if (line === now) return;
    rows[now]?.classList.remove("now");
    rows[(now = line)]?.classList.add("now");
  };
}
