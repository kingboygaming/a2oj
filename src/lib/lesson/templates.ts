import type { Difficulty, Language } from "@prisma/client";
import { generateTestInputs, type TestGeneratorSpec } from "@/lib/test-generator";
import type { HiddenTestKind, LessonContent, LessonHiddenTestData } from "./types";
import { MAX_HIDDEN_TESTS, MAX_SAMPLES } from "./schemas";

type SolutionPair = Record<Language, string>;

type TopicTemplate = {
  id: string;
  keywords: string[];
  difficulty: Difficulty;
  title: string;
  topics: string[];
  prerequisites: string[];
  objectives: string[];
  theory: string;
  exampleTitle: string;
  exampleCode: SolutionPair;
  exampleExplanation: string;
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  explanation: string;
  samples: { input: string; output: string; explanation: string }[];
  spec: TestGeneratorSpec;
  postProcessInput?: (input: string) => string;
  computeOutput: (input: string) => string;
};

const CPP_HEADER = `#include <bits/stdc++.h>
using namespace std;
`;

const PYTHON_HEADER = `import sys
`;

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i += 1) {
    if (n % i === 0) return false;
  }
  return true;
}

function fibonacciBigInt(n: number): string {
  let prev = BigInt(0);
  let curr = BigInt(1);
  for (let i = 2; i <= n; i += 1) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  return (n === 0 ? BigInt(0) : curr).toString();
}

function parseNumbers(input: string): number[] {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => Number(token));
}

const TEMPLATES: TopicTemplate[] = [
  {
    id: "two-sum",
    keywords: ["tong hai so", "tong 2 so", "cong hai so", "a + b", "sum of two", "two sum"],
    difficulty: "EASY",
    title: "Tổng của hai số nguyên",
    topics: ["nhap xuat", "so hoc co ban"],
    prerequisites: ["Biết đọc/ghi dữ liệu từ stdin/stdout", "Kiểu số nguyên"],
    objectives: ["Đọc hai số nguyên từ đầu vào chuẩn", "Cộng hai số và in kết quả đúng định dạng"],
    theory: `### Đọc dữ liệu và kiểu dữ liệu

Trong lập trình thi đấu, dữ liệu thường được đọc từ **stdin** và kết quả in ra **stdout**.
Hai số nguyên có thể âm hoặc dương; nếu mỗi số nằm trong khoảng \`[-10^9, 10^9]\` thì tổng nằm trong \`[-2\\cdot 10^9, 2\\cdot 10^9]\`.
Dùng kiểu 64-bit (\`long long\` trong C++) để tránh tràn số khi mở rộng ràng buộc.`,
    exampleTitle: "Ví dụ cộng hai số",
    exampleCode: {
      CPP: `${CPP_HEADER}
int main() {
    long long a, b;
    cin >> a >> b;
    cout << a + b << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    parts = sys.stdin.read().split()
    a, b = int(parts[0]), int(parts[1])
    print(a + b)

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Đọc đúng hai token số nguyên, cộng và in ra một dòng duy nhất.",
    problemStatement: "Cho hai số nguyên `a` và `b`. Hãy tính tổng `a + b`.",
    inputFormat: "Một dòng chứa hai số nguyên `a` và `b`, cách nhau bởi dấu cách.",
    outputFormat: "In ra một số nguyên duy nhất là tổng của `a` và `b`.",
    constraints: "`-10^9 ≤ a, b ≤ 10^9`.",
    explanation: `### Ý tưởng

Đọc hai số nguyên \`a, b\` và in trực tiếp \`a + b\`.
Độ phức tạp: \`O(1)\` thời gian, \`O(1)\` bộ nhớ.`,
    samples: [
      { input: "3 4\n", output: "7\n", explanation: "3 + 4 = 7." },
      { input: "-10 5\n", output: "-5\n", explanation: "Tổng có thể âm." },
    ],
    spec: {
      variables: [
        { name: "a", type: "int", min: -1_000_000_000, max: 1_000_000_000 },
        { name: "b", type: "int", min: -1_000_000_000, max: 1_000_000_000 },
      ],
      template: "{a} {b}\n",
    },
    computeOutput: (input) => {
      const [a, b] = parseNumbers(input);
      return `${a + b}\n`;
    },
  },
  {
    id: "array-sum",
    keywords: ["tong mang", "tong cua mang", "tong day so", "tong cac phan tu", "sum array", "array sum"],
    difficulty: "EASY",
    title: "Tổng các phần tử của mảng",
    topics: ["mang", "vong lap"],
    prerequisites: ["Vòng lặp `for`", "Mảng một chiều"],
    objectives: ["Duyệt mảng một chiều", "Tính tổng dùng biến tích lũy kiểu 64-bit"],
    theory: `### Tích lũy tổng trên mảng

Khởi tạo biến \`sum = 0\`, sau đó duyệt từng phần tử \`x\` của mảng và cộng \`sum += x\`.
Vì \`n ≤ 100\` và \`|a_i| ≤ 10^6\`, tổng tuyệt đối không vượt quá \`10^8\`, nhưng dùng \`long long\` vẫn là thói quen an toàn.`,
    exampleTitle: "Ví dụ duyệt mảng",
    exampleCode: {
      CPP: `${CPP_HEADER}
int main() {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        sum += x;
    }
    cout << sum << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    data = list(map(int, sys.stdin.read().split()))
    n = data[0]
    print(sum(data[1:1 + n]))

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Duyệt đúng `n` phần tử đầu tiên sau `n` rồi cộng dồn.",
    problemStatement: "Cho số nguyên `n` và một dãy gồm `n` số nguyên `a_1, a_2, ..., a_n`. Hãy tính tổng của dãy.",
    inputFormat: "Dòng 1 chứa số nguyên `n`. Dòng 2 chứa `n` số nguyên `a_1 ... a_n`.",
    outputFormat: "In ra một số nguyên duy nhất là tổng của dãy.",
    constraints: "`1 ≤ n ≤ 100`, `-10^6 ≤ a_i ≤ 10^6`.",
    explanation: `### Ý tưởng

Duyệt \`n\` phần tử và cộng dồn vào biến tổng.
Độ phức tạp: \`O(n)\` thời gian, \`O(1)\` bộ nhớ ngoài mảng đầu vào.`,
    samples: [
      { input: "3\n1 2 3\n", output: "6\n", explanation: "1 + 2 + 3 = 6." },
      { input: "4\n-5 0 5 10\n", output: "10\n", explanation: "Tổng có sự triệt tiêu số âm và số dương." },
    ],
    spec: {
      variables: [
        { name: "n", type: "int", min: 1, max: 100 },
        { name: "arr", type: "intArray", length: "n", min: -1_000_000, max: 1_000_000 },
      ],
      template: "{n}\n{arr}\n",
    },
    computeOutput: (input) => {
      const data = parseNumbers(input);
      return `${data.slice(1, 1 + data[0]).reduce((acc, value) => acc + value, 0)}\n`;
    },
  },
  {
    id: "array-max",
    keywords: ["tim max", "so lon nhat", "gia tri lon nhat", "max array", "maximum"],
    difficulty: "EASY",
    title: "Tìm phần tử lớn nhất trong mảng",
    topics: ["mang", "vong lap"],
    prerequisites: ["Đọc mảng từ stdin", "So sánh hai số nguyên"],
    objectives: ["Khởi tạo đáp án từ phần tử đầu tiên", "Cập nhật maximum khi duyệt mảng"],
    theory: `### Tìm giá trị lớn nhất

Gán \`best = a_1\`, rồi duyệt các phần tử từ \`a_2\` đến \`a_n\`: nếu \`a_i > best\` thì cập nhật \`best = a_i\`.
Không nên khởi tạo \`best = 0\`, vì mảng có thể toàn số âm.`,
    exampleTitle: "Ví dụ cập nhật maximum",
    exampleCode: {
      CPP: `${CPP_HEADER}
int main() {
    int n;
    cin >> n;
    long long best;
    cin >> best;
    for (int i = 1; i < n; ++i) {
        long long x;
        cin >> x;
        if (x > best) best = x;
    }
    cout << best << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    data = list(map(int, sys.stdin.read().split()))
    n = data[0]
    arr = data[1:1 + n]
    print(max(arr))

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Khởi tạo bằng phần tử đầu tiên để xử lý đúng trường hợp mảng toàn số âm.",
    problemStatement: "Cho số nguyên `n` và dãy `n` số nguyên. Hãy tìm giá trị lớn nhất trong dãy.",
    inputFormat: "Dòng 1 chứa `n`. Dòng 2 chứa `n` số nguyên `a_1 ... a_n`.",
    outputFormat: "In ra một số nguyên duy nhất là giá trị lớn nhất.",
    constraints: "`1 ≤ n ≤ 100`, `-10^6 ≤ a_i ≤ 10^6`.",
    explanation: `### Ý tưởng

Khởi tạo \`best = a_1\`, duyệt từng phần tử còn lại và giữ giá trị lớn hơn.
Độ phức tạp: \`O(n)\` thời gian, \`O(1)\` bộ nhớ phụ.`,
    samples: [
      { input: "4\n3 -2 9 1\n", output: "9\n", explanation: "9 là phần tử lớn nhất." },
      { input: "3\n-8 -3 -10\n", output: "-3\n", explanation: "Mảng toàn số âm vẫn có maximum đúng." },
    ],
    spec: {
      variables: [
        { name: "n", type: "int", min: 1, max: 100 },
        { name: "arr", type: "intArray", length: "n", min: -1_000_000, max: 1_000_000 },
      ],
      template: "{n}\n{arr}\n",
    },
    computeOutput: (input) => {
      const data = parseNumbers(input);
      return `${Math.max(...data.slice(1, 1 + data[0]))}\n`;
    },
  },
  {
    id: "reverse-string",
    keywords: ["dao chuoi", "dao xau", "nguoc chuoi", "reverse string"],
    difficulty: "EASY",
    title: "Đảo ngược xâu ký tự",
    topics: ["xau ky tu", "chuoi"],
    prerequisites: ["Đọc xâu từ stdin", "Truy cập ký tự theo chỉ số"],
    objectives: ["Đọc một xâu không chứa khoảng trắng", "Tạo xâu mới theo thứ tự ngược lại"],
    theory: `### Xâu ký tự và đảo ngược

Xâu ký tự là dãy các ký tự có chỉ số từ \`0\` đến \`|s| - 1\`.
Để đảo ngược, lấy các ký tự từ cuối về đầu hoặc dùng hàm có sẵn (\`std::reverse\` trong C++, lát cắt \`[::-1]\` trong Python).
Chú ý xâu đầu vào chỉ gồm chữ thường không dấu, không có khoảng trắng.`,
    exampleTitle: "Ví dụ đảo xâu",
    exampleCode: {
      CPP: `${CPP_HEADER}
#include <algorithm>
#include <string>
int main() {
    string s;
    cin >> s;
    reverse(s.begin(), s.end());
    cout << s << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    s = sys.stdin.read().strip()
    print(s[::-1])

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Đọc toàn bộ xâu rồi in ra bản đảo ngược.",
    problemStatement: "Cho một xâu `s` chỉ gồm các chữ cái tiếng Anh thường. Hãy in ra xâu thu được sau khi đảo ngược thứ tự các ký tự.",
    inputFormat: "Một dòng chứa xâu `s` (không có khoảng trắng).",
    outputFormat: "In ra xâu đã đảo ngược.",
    constraints: "`1 ≤ |s| ≤ 1000`, `s` chỉ gồm các ký tự `a` đến `z`.",
    explanation: `### Ý tưởng

Duyệt xâu từ chỉ số \`|s| - 1\` về \`0\`, hoặc dùng \`reverse\` / \`[::-1]\`.
Độ phức tạp: \`O(|s|)\` thời gian và \`O(|s|)\` bộ nhớ.`,
    samples: [
      { input: "abc\n", output: "cba\n", explanation: "Đảo `abc` thành `cba`." },
      { input: "a\n", output: "a\n", explanation: "Xâu một ký tự không đổi." },
    ],
    spec: {
      variables: [
        { name: "s", type: "string", minLength: 1, maxLength: 1000, alphabet: "abcdefghijklmnopqrstuvwxyz" },
      ],
      template: "{s}\n",
    },
    computeOutput: (input) => `${[...input.trim().split(/\s+/)[0]].reverse().join("")}\n`,
  },
  {
    id: "frequency-count",
    keywords: ["dem tan suat", "tan suat", "so lan xuat hien", "dem so lan", "frequency"],
    difficulty: "EASY",
    title: "Đếm tần suất xuất hiện của một giá trị",
    topics: ["mang", "dem"],
    prerequisites: ["Vòng lặp `for`", "So sánh bằng nhau"],
    objectives: ["Đọc dãy số và giá trị cần tìm `k`", "Đếm số lần `k` xuất hiện trong dãy"],
    theory: `### Đếm tần suất

Duyệt từng phần tử \`a_i\` của dãy, tăng biến đếm nếu \`a_i == k\`.
Cách này không cần mảng phụ, chạy trong \`O(n)\` và dễ kiểm soát với dữ liệu nhỏ.
Nếu cần truy vấn nhiều giá trị khác nhau, có thể dùng **mảng tần suất** hoặc \`map\` có kích thước bằng miền giá trị.`,
    exampleTitle: "Ví dụ đếm bằng vòng lặp",
    exampleCode: {
      CPP: `${CPP_HEADER}
int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int k;
    cin >> k;
    int count = 0;
    for (int x : a) if (x == k) ++count;
    cout << count << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    data = list(map(int, sys.stdin.read().split()))
    n = data[0]
    arr = data[1:1 + n]
    k = data[1 + n]
    print(arr.count(k))

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Đọc `n` phần tử, sau đó đọc `k` và đếm số phần tử bằng `k`.",
    problemStatement: "Cho số nguyên `n`, dãy `n` số nguyên `a_1 ... a_n` và số nguyên `k`. Hãy đếm số lần xuất hiện của `k` trong dãy.",
    inputFormat: "Dòng 1 chứa `n`. Dòng 2 chứa `n` số nguyên. Dòng 3 chứa số nguyên `k`.",
    outputFormat: "In ra một số nguyên duy nhất là số lần xuất hiện của `k`.",
    constraints: "`1 ≤ n ≤ 100`, `1 ≤ a_i, k ≤ 100`.",
    explanation: `### Ý tưởng

Duyệt toàn bộ dãy và đếm các phần tử bằng \`k\`.
Độ phức tạp: \`O(n)\` thời gian, \`O(n)\` hoặc \`O(1)\` bộ nhớ tùy cách lưu dãy.`,
    samples: [
      { input: "5\n1 2 2 3 2\n2\n", output: "3\n", explanation: "Giá trị 2 xuất hiện 3 lần." },
      { input: "3\n4 5 6\n9\n", output: "0\n", explanation: "Giá trị 9 không xuất hiện." },
    ],
    spec: {
      variables: [
        { name: "n", type: "int", min: 1, max: 100 },
        { name: "arr", type: "intArray", length: "n", min: 1, max: 100 },
        { name: "k", type: "int", min: 1, max: 100 },
      ],
      template: "{n}\n{arr}\n{k}\n",
    },
    computeOutput: (input) => {
      const data = parseNumbers(input);
      const n = data[0];
      const k = data[1 + n];
      return `${data.slice(1, 1 + n).filter((value) => value === k).length}\n`;
    },
  },
  {
    id: "prime-check",
    keywords: ["so nguyen to", "kiem tra nguyen to", "prime"],
    difficulty: "MEDIUM",
    title: "Kiểm tra số nguyên tố",
    topics: ["so hoc", "nguyen to"],
    prerequisites: ["Toán tử chia lấy dư `%`", "Vòng lặp `while`/`for`"],
    objectives: ["Nhận diện các trường hợp biên `n < 2`", "Kiểm tra ước bằng vòng lặp tới `√n`"],
    theory: `### Số nguyên tố và tối ưu kiểm tra

Số nguyên tố là số nguyên lớn hơn \`1\` và chỉ có hai ước dương là \`1\` và chính nó.
Nếu \`n\` có ước \`d > √n\` thì bắt buộc có ước đối xứng \`n / d < √n\`, vì thế chỉ cần thử các ước \`d\` từ \`2\` đến \`⌊√n⌋\`.
Trong C++ dùng điều kiện \`i * i <= n\` với \`long long\` để tránh dùng số thực.`,
    exampleTitle: "Ví dụ kiểm tra ước",
    exampleCode: {
      CPP: `${CPP_HEADER}
bool isPrime(long long n) {
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; ++i) {
        if (n % i == 0) return false;
    }
    return true;
}
int main() {
    long long n;
    cin >> n;
    cout << (isPrime(n) ? "YES" : "NO") << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def is_prime(n: int) -> bool:
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

def main():
    n = int(sys.stdin.read().strip())
    print("YES" if is_prime(n) else "NO")

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Thử các ước từ 2 tới √n; dừng sớm ngay khi tìm thấy ước.",
    problemStatement: "Cho số nguyên `n`. Hãy xác định `n` có phải số nguyên tố hay không.",
    inputFormat: "Một dòng chứa duy nhất số nguyên `n`.",
    outputFormat: "In `YES` nếu `n` là số nguyên tố, ngược lại in `NO`.",
    constraints: "`1 ≤ n ≤ 1 000 000`.",
    explanation: `### Ý tưởng

Loại bỏ \`n < 2\`, sau đó kiểm tra tính chia hết cho mọi \`i\` với \`2 ≤ i ≤ √n\`.
Độ phức tạp: \`O(√n)\` thời gian, \`O(1)\` bộ nhớ.`,
    samples: [
      { input: "17\n", output: "YES\n", explanation: "17 không có ước nào ngoài 1 và 17." },
      { input: "1\n", output: "NO\n", explanation: "1 không phải số nguyên tố." },
    ],
    spec: {
      variables: [{ name: "n", type: "int", min: 1, max: 1_000_000 }],
      template: "{n}\n",
    },
    computeOutput: (input) => `${isPrime(parseNumbers(input)[0]) ? "YES" : "NO"}\n`,
  },
  {
    id: "fibonacci",
    keywords: ["fibonacci", "fibonaci", "day fibo"],
    difficulty: "MEDIUM",
    title: "Tính số Fibonacci thứ n",
    topics: ["quy hoach dong", "day so"],
    prerequisites: ["Vòng lặp", "Kiểu số nguyên 64-bit"],
    objectives: ["Hiểu định nghĩa đệ quy của dãy Fibonacci", "Tính lặp để tránh độ phức tạp mũ"],
    theory: `### Dãy Fibonacci

Định nghĩa: \`F(0) = 0\`, \`F(1) = 1\`, và \`F(n) = F(n - 1) + F(n - 2)\` với \`n ≥ 2\`.
Đệ quy trực tiếp tính lại nhiều lần cùng một trạng thái (\`O(2^n)\`). Thay vào đó, lưu hai giá trị gần nhất \`prev, curr\` và cập nhật từng bước trong \`O(n)\`.
Với \`n ≤ 90\`, \`F(90) = 2880067194370816120\` vẫn nằm trong phạm vi \`long long\` có dấu.`,
    exampleTitle: "Ví dụ tính lặp",
    exampleCode: {
      CPP: `${CPP_HEADER}
int main() {
    int n;
    cin >> n;
    long long f0 = 0, f1 = 1;
    if (n == 0) {
        cout << f0 << '\\n';
        return 0;
    }
    for (int i = 2; i <= n; ++i) {
        long long next = f0 + f1;
        f0 = f1;
        f1 = next;
    }
    cout << f1 << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    n = int(sys.stdin.read().strip())
    f0, f1 = 0, 1
    for _ in range(2, n + 1):
        f0, f1 = f1, f0 + f1
    print(f0 if n == 0 else f1)

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Chỉ giữ hai số gần nhất; xử lý riêng `n = 0`.",
    problemStatement: "Cho số nguyên không âm `n`. Hãy tính `F(n)` với `F(0) = 0`, `F(1) = 1`, `F(n) = F(n-1) + F(n-2)`.",
    inputFormat: "Một dòng chứa duy nhất số nguyên `n`.",
    outputFormat: "In ra một số nguyên duy nhất là `F(n)`.",
    constraints: "`0 ≤ n ≤ 90`.",
    explanation: `### Ý tưởng

Dùng vòng lặp cập nhật \`(f0, f1) → (f1, f0 + f1)\` từ \`2\` đến \`n\`.
Độ phức tạp: \`O(n)\` thời gian, \`O(1)\` bộ nhớ.`,
    samples: [
      { input: "0\n", output: "0\n", explanation: "F(0) = 0." },
      { input: "10\n", output: "55\n", explanation: "F(10) = 55." },
    ],
    spec: {
      variables: [{ name: "n", type: "int", min: 0, max: 90 }],
      template: "{n}\n",
    },
    computeOutput: (input) => `${fibonacciBigInt(parseNumbers(input)[0])}\n`,
  },
  {
    id: "binary-search",
    keywords: ["tim kiem nhi phan", "binary search"],
    difficulty: "MEDIUM",
    title: "Tìm kiếm nhị phân trên mảng đã sắp xếp",
    topics: ["tim kiem nhi phan", "mang"],
    prerequisites: ["Mảng đã sắp xếp tăng dần", "Vòng lặp và chia đôi đoạn"],
    objectives: ["Duy trì đoạn tìm kiếm `[left, right]`", "Tìm vị trí xuất hiện đầu tiên của `k` trong `O(log n)`"],
    theory: `### Tìm kiếm nhị phân

Với mảng tăng dần, tại mỗi bước xét điểm giữa \`mid\`:
- Nếu \`a[mid] >= k\`, đáp án nằm ở \`mid\` hoặc bên trái \`mid\`, nên thu hẹp \`right = mid - 1\`.
- Ngược lại, đáp án nằm bên phải \`mid\`, đặt \`left = mid + 1\`.

Ghi nhận \`ans = mid\` mỗi khi \`a[mid] == k\` để thu được **vị trí đầu tiên** khi giá trị lặp lại.`,
    exampleTitle: "Ví dụ tìm vị trí đầu tiên",
    exampleCode: {
      CPP: `${CPP_HEADER}
int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int k;
    cin >> k;
    int left = 0, right = n - 1, ans = -1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] >= k) {
            if (a[mid] == k) ans = mid;
            right = mid - 1;
        } else {
            left = mid + 1;
        }
    }
    cout << ans << '\\n';
    return 0;
}`,
      PYTHON: `${PYTHON_HEADER}
def main():
    data = list(map(int, sys.stdin.read().split()))
    n = data[0]
    a = data[1:1 + n]
    k = data[1 + n]
    left, right, ans = 0, n - 1, -1
    while left <= right:
        mid = (left + right) // 2
        if a[mid] >= k:
            if a[mid] == k:
                ans = mid
            right = mid - 1
        else:
            left = mid + 1
    print(ans)

if __name__ == "__main__":
    main()`,
    },
    exampleExplanation: "Chỉ số trả về bắt đầu từ 0; trả -1 nếu không tìm thấy `k`.",
    problemStatement: "Cho số nguyên `n`, một mảng `a` gồm `n` số nguyên đã sắp xếp **tăng không giảm**, và số nguyên `k`. Hãy tìm chỉ số nhỏ nhất (đánh số từ `0`) của `k` trong mảng, hoặc in `-1` nếu không có.",
    inputFormat: "Dòng 1 chứa `n`. Dòng 2 chứa `n` số nguyên tăng không giảm. Dòng 3 chứa `k`.",
    outputFormat: "In ra chỉ số nhỏ nhất của `k`, hoặc `-1` nếu `k` không xuất hiện.",
    constraints: "`1 ≤ n ≤ 100`, `1 ≤ a_1 ≤ a_2 ≤ ... ≤ a_n ≤ 1000`, `1 ≤ k ≤ 1000`.",
    explanation: `### Ý tưởng

Áp dụng tìm kiếm nhị phân biến thể "first occurrence": khi \`a[mid] >= k\` thì lưu \`ans = mid\` (nếu bằng) và dịch \`right\` sang trái.
Độ phức tạp: \`O(log n)\` thời gian, \`O(1)\` bộ nhớ phụ.`,
    samples: [
      { input: "5\n1 2 2 2 5\n2\n", output: "1\n", explanation: "2 xuất hiện đầu tiên tại chỉ số 1." },
      { input: "4\n1 3 5 7\n4\n", output: "-1\n", explanation: "Không có giá trị 4 trong mảng." },
    ],
    spec: {
      variables: [
        { name: "n", type: "int", min: 1, max: 100 },
        { name: "arr", type: "intArray", length: "n", min: 1, max: 1000 },
        { name: "k", type: "int", min: 1, max: 1000 },
      ],
      template: "{n}\n{arr}\n{k}\n",
    },
    postProcessInput: (input) => {
      const data = parseNumbers(input);
      const n = data[0];
      const sorted = data.slice(1, 1 + n).sort((a, b) => a - b);
      return `${n}\n${sorted.join(" ")}\n${data[1 + n]}\n`;
    },
    computeOutput: (input) => {
      const data = parseNumbers(input);
      const n = data[0];
      const arr = data.slice(1, 1 + n);
      const k = data[1 + n];
      return `${arr.indexOf(k)}\n`;
    },
  },
];

function escapeInline(text: string): string {
  return text.replace(/[<>]`/g, "").trim();
}

function normalizeForMatch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function sampleBlock(samples: LessonContent["sampleTests"]): string {
  return samples.map((sample, index) => `
### Ví dụ ${index + 1}
**Input**
\`\`\`
${sample.input.trimEnd()}
\`\`\`
**Output**
\`\`\`
${sample.output.trimEnd()}
\`\`\`${sample.explanation ? `\n\n${sample.explanation}` : ""}`).join("\n");
}

function buildHiddenTests(template: TopicTemplate, count: number): LessonHiddenTestData[] {
  const rawInputs = generateTestInputs(template.spec, count, "mixed").map(
    (input) => template.postProcessInput ? template.postProcessInput(input) : input,
  );
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const input of rawInputs) {
    const key = input.trim().replace(/\s+/g, " ");
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(input);
  }
  return unique.slice(0, MAX_HIDDEN_TESTS).map((input, index, all) => {
    const kind: HiddenTestKind = index < 2 ? "edge" : index === all.length - 1 ? "stress" : "random";
    return {
      input,
      output: template.computeOutput(input),
      kind,
      points: 100,
      order: index,
    };
  });
}

function buildFromTemplate(
  template: TopicTemplate,
  language: Language,
  difficulty: Difficulty | null,
  guidedNotes: string,
): { content: LessonContent; hiddenTests: LessonHiddenTestData[] } {
  const sampleTests = template.samples.slice(0, MAX_SAMPLES);
  const notes = guidedNotes.trim()
    ? `\n\n> **Ghi chú hướng dẫn của người dùng:** ${escapeInline(guidedNotes)}\n`
    : "";
  const content: LessonContent = {
    title: template.title,
    description: `${template.problemStatement} Bài học kèm lý thuyết, ví dụ và lời giải ${language === "CPP" ? "C++" : "Python"}.`,
    learningObjectives: template.objectives,
    difficulty: difficulty ?? template.difficulty,
    topics: template.topics,
    prerequisites: template.prerequisites,
    lessonContent: `${template.theory}${notes}`,
    examples: [{
      title: template.exampleTitle,
      code: template.exampleCode[language],
      explanation: template.exampleExplanation,
    }],
    problemStatement: `${template.problemStatement}\n${sampleBlock(sampleTests)}`,
    inputFormat: template.inputFormat,
    outputFormat: template.outputFormat,
    constraints: template.constraints,
    sampleTests,
    referenceSolution: { language, source: template.exampleCode[language] },
    solutionExplanation: template.explanation,
    timeLimitMs: 1000,
    memoryLimitMb: 256,
  };
  return { content, hiddenTests: buildHiddenTests(template, 6) };
}

/** Sinh bản nháp khung trung thực cho chủ đề chưa có mẫu (không bịa đề bài). */
export function buildSkeletonDraft(
  topic: string,
  language: Language,
  difficulty: Difficulty | null,
  guidedNotes: string,
): { content: LessonContent; hiddenTests: LessonHiddenTestData[] } {
  const safeTopic = escapeInline(topic);
  const notes = guidedNotes.trim() ? `\n\n> **Ghi chú hướng dẫn:** ${escapeInline(guidedNotes)}\n` : "";
  const content: LessonContent = {
    title: safeTopic,
    description: `Bản nháp khung cho chủ đề "${safeTopic}" — chưa có nội dung mẫu tự động. Cần chỉnh sửa thủ công trước khi kiểm chứng và xuất bản.`,
    learningObjectives: [],
    difficulty,
    topics: ["nhap", "chua phan loai"],
    prerequisites: [],
    lessonContent: `### Bản nháp khung — CHƯA KIỂM CHỨNG

Chủ đề: **${safeTopic}**

Hệ thống chưa có mẫu đáng tin cậy cho chủ đề này và không tự bịa đề bài. Hãy hoàn thiện các mục sau:
1. Mục tiêu học tập và kiến thức tiên quyết.
2. Nội dung lý thuyết + ví dụ minh họa.
3. Đề bài, định dạng đầu vào/đầu ra và ràng buộc.
4. Ít nhất 1 sample test và 1 hidden test có đáp án đúng.
5. Lời giải tham chiếu (${language === "CPP" ? "C++" : "Python"}) và giải thích thuật toán.${notes}`,
    examples: [],
    problemStatement: `### Đề bài (cần chỉnh sửa)\n\nChủ đề: ${safeTopic}\n\n> Đây là bản nháp khung, chưa có đề bài hoàn chỉnh. Không nên xuất bản khi chưa bổ sung nội dung và kiểm chứng.`,
    inputFormat: "Chưa khai báo — cần chỉnh sửa thủ công.",
    outputFormat: "Chưa khai báo — cần chỉnh sửa thủ công.",
    constraints: "Chưa khai báo ràng buộc — cần chỉnh sửa thủ công.",
    sampleTests: [],
    referenceSolution: null,
    solutionExplanation: "Chưa có lời giải — cần chỉnh sửa thủ công.",
    timeLimitMs: 1000,
    memoryLimitMb: 256,
  };
  return { content, hiddenTests: [] };
}

export function findTemplate(topic: string): TopicTemplate | null {
  const normalized = normalizeForMatch(topic);
  return TEMPLATES.find((template) =>
    template.keywords.some((keyword) => normalized.includes(normalizeForMatch(keyword))),
  ) ?? null;
}

export function generateFromTemplate(input: {
  topic: string;
  language: Language;
  difficulty: Difficulty | null;
  guidedNotes?: string;
}): { content: LessonContent; hiddenTests: LessonHiddenTestData[]; recognized: boolean } {
  const template = findTemplate(input.topic);
  if (!template) {
    return {
      ...buildSkeletonDraft(input.topic, input.language, input.difficulty, input.guidedNotes ?? ""),
      recognized: false,
    };
  }
  return {
    ...buildFromTemplate(template, input.language, input.difficulty, input.guidedNotes ?? ""),
    recognized: true,
  };
}

/** Dùng cho regenerate: lấy bộ nội dung/sample/hidden của cùng chủ đề theo mẫu. */
export function regenerateFromTemplate(input: {
  topic: string;
  language: Language;
  difficulty: Difficulty | null;
  guidedNotes?: string;
}) {
  return generateFromTemplate(input);
}
