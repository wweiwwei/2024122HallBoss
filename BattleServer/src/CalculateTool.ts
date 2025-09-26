export default class CalculateTool {
    static eval(str: string): number {
        let nums = [];
        let symbol = [];
        let tmp = "";
        for (let i = 0; i < str.length; ++i) {
            if ("0123456789".indexOf(str[i]) > -1) {
                tmp += str[i];
            } else if ("+-*/".indexOf(str[i]) > -1) {
                nums.push(Number(tmp));
                symbol.push(str[i]);
                tmp = "";
            }
        }
        nums.push(Number(tmp));

        if (nums.length > 2) {
            return nums[2] * nums[1] + nums[0];
        } else {
            return nums[1] * nums[0];
        }
    }

    static divide(a: number, b: number) {
        if (b === 0) return 0;
        return a / b;
    }

    static parseFormulaAst<T>(str: string, symbolList: string[], subSymbolList: string[] = []): FormulaAst<T> {
        const hasTrim = str.split(" ").join("")
        if (hasTrim.length === 0) throw new Error("公式解析失败，公式为空")
        return Parser.generate(hasTrim, symbolList, subSymbolList)
    }

    static bindIntFunc<T>(ast: FormulaAst<T>, func: (k: string, p: T) => number) {
        ast.forEach(n => {
            if (n instanceof SymbolValue) {
                n.bindSymbolEvalInt(func)
            }
        })
    }

    static bindDoubleFunc<T>(ast: FormulaAst<T>, func: (k: string, p: T) => number) {
        ast.forEach(n => {
            if (n instanceof SymbolValue) {
                n.bindSymbolEvalDouble(func)
            }
        })
    }

    static bindDoubleFuncForBinarySymbol<T>(ast: FormulaAst<T>, func: (k1: string, k2: string, p: T) => number) {
        ast.forEach(n => {
            if (n instanceof BinarySymbolValue) {
                n.bindSymbolEvalDouble(func)
            }
        })
    }

    static bindIntFuncForBinarySymbol<T>(ast: FormulaAst<T>, func: (k1: string, k2: string, p: T) => number) {
        ast.forEach(n => {
            if (n instanceof BinarySymbolValue) {
                n.bindSymbolEvalInt(func)
            }
        })
    }

    static containKey<T>(ast: FormulaAst<T>, k: string): boolean {
        let res = false
        ast.forEach(n => {
            if (n instanceof SymbolValue) {
                if (n.containKey(k)) res = true
            }
        })
        return res
    }
}

const functionNameList = ["Max", "Min"]
class Token_Int { constructor(public value: number) { } }
class Token_Double { constructor(public value: number) { } }
class Token_Symbol { constructor(public key: string) { } }
class Token_BinarySymbol { constructor(public k1: string, public k2: string) { } }
class Token_FunctionCall { constructor(public name: string) { } }
const Token_Op_Add = "+"
const Token_Op_Sub = "-"
const Token_Op_Mul = "*"
const Token_Op_Div = "/"
const Token_Parentheses_Left = "("
const Token_Parentheses_Right = ")"
const Token_Comma = ","

// 词法分析
class Lexer {

    constructor(
        public str: string,
        public symbolList: string[],
        public subSymbolList: string[],
    ) { }
    private curIndex = 0
    private res: any[] = []

    generate() {
        // console.log(this.str)
        this.curIndex = 0
        this.res = []
        while (!this.hasFinish()) {
            this.nextStep()
        }
        return this.res;
    }

    private nextStep() {
        const c = this.str[this.curIndex]
        if ("0123456789".indexOf(c) > -1) {
            this.parseNumber();
        } else {
            switch (c) {
                case "+": this.res.push(Token_Op_Add); this.eat(1); break;
                case "-": {
                    if (this.curIndex === 0 || "+-*/(".indexOf(this.str[this.curIndex - 1]) > -1) {
                        this.parseNumber();
                    } else {
                        this.res.push(Token_Op_Sub); this.eat(1);
                    }
                    break;
                }
                case "*": this.res.push(Token_Op_Mul); this.eat(1); break;
                case "/": this.res.push(Token_Op_Div); this.eat(1); break;
                case "(": this.res.push(Token_Parentheses_Left); this.eat(1); break;
                case ")": this.res.push(Token_Parentheses_Right); this.eat(1); break;
                case ",": this.res.push(Token_Comma); this.eat(1); break;
                default: this.parseSymbol();
            }
        }
    }

    private hasFinish() { return this.curIndex >= this.str.length }
    private eat(count: number) { this.curIndex += count }

    private parseSymbol() {
        const i = this.symbolList.findIndex(s => this.test(s))
        if (i > -1) {
            const s = this.symbolList[i]
            this.res.push(new Token_Symbol(s))
            this.eat(s.length)
        } else {
            this.parseBinarySymbol()
        }
    }

    private parseBinarySymbol() {
        const i = this.subSymbolList.findIndex(s => this.test(s))
        if (i > -1) {
            const s1 = this.subSymbolList[i]
            const ii = this.symbolList.findIndex(s => this.test(s, s1.length + 1))
            if (ii > -1) {
                const s2 = this.symbolList[ii]
                this.res.push(new Token_BinarySymbol(s1, s2))
                this.eat(s1.length + s2.length + 1)
            } else {
                throw new Error(`解析失败 ${this.str}`)
            }
        } else {
            this.parseFunctionName()
        }
    }

    private parseFunctionName() {
        const i = functionNameList.findIndex(s => this.test(s))
        if (i > -1) {
            const s = functionNameList[i]
            this.res.push(new Token_FunctionCall(s))
            this.eat(s.length)
        } else {
            throw new Error(`解析失败 ${this.str}`)
        }
    }

    private test(s: string, offset = 0) {
        const slice = this.str.slice(this.curIndex + offset, this.curIndex + s.length + offset);
        return slice === s
    }

    private parseNumber() {
        let offset = this.curIndex;
        let n = "";
        if (this.str[offset] === "-") {
            n += "-"
            offset++
        }
        while ("0123456789.".indexOf(this.str[offset]) > -1) {
            n += this.str[offset]
            offset++
        }
        if (n.indexOf(".") > -1) {
            this.res.push(new Token_Double(parseFloat(n)))
        } else {
            this.res.push(new Token_Int(parseInt(n)))
        }
        this.eat(n.length);
    }
}

export interface FormulaAst<T> {
    evalInt(p: T): number;
    evalDouble(p: T): number;
    forEach(func: (a: FormulaAst<T>) => void): void;
}
class IntValue<T> implements FormulaAst<T> {
    constructor(public value: number) { }
    evalInt(p: T): number { return this.value }
    evalDouble(p: T): number { return this.value }
    forEach(func: (a: FormulaAst<T>) => void) { func(this) }
}

class DoubleValue<T> implements FormulaAst<T> {
    constructor(public value: number) { }
    evalInt(p: T): number { return this.value }
    evalDouble(p: T): number { return this.value }
    forEach(func: (a: FormulaAst<T>) => void) { func(this) }
}

class SymbolValue<T> implements FormulaAst<T> {
    constructor(public key: string) { }
    private intFunc: (k: string, p: T) => number
    private doubleFunc: (k: string, p: T) => number
    evalInt(p: T): number { return this.intFunc(this.key, p) }
    evalDouble(p: T): number { return this.doubleFunc(this.key, p) }
    forEach(func: (a: FormulaAst<T>) => void) { func(this) }
    containKey(key: string) { return this.key === key }
    bindSymbolEvalInt(func: (k: string, p: T) => number) { this.intFunc = func }
    bindSymbolEvalDouble(func: (k: string, p: T) => number) { this.doubleFunc = func }
}

class BinarySymbolValue<T> implements FormulaAst<T> {
    constructor(public k1: string, public k2: string) { }
    private intFunc: (k1: string, k2: string, p: T) => number
    private doubleFunc: (k1: string, k2: string, p: T) => number
    evalInt(p: T): number { return this.intFunc(this.k1, this.k2, p) }
    evalDouble(p: T): number { return this.doubleFunc(this.k1, this.k2, p) }
    forEach(func: (a: FormulaAst<T>) => void) { func(this) }
    containKey(key: string) { return this.k1 === key || this.k2 === key }
    bindSymbolEvalInt(func: (k1: string, k2: string, p: T) => number) { this.intFunc = func }
    bindSymbolEvalDouble(func: (k1: string, k2: string, p: T) => number) { this.doubleFunc = func }
}

class BinaryOperation<T> implements FormulaAst<T>{
    constructor(
        public e1: FormulaAst<T>,
        public op: any,
        public e2: FormulaAst<T>,
    ) { }

    evalInt(p: T): number {
        switch (this.op) {
            case Token_Op_Add: return this.e1.evalInt(p) + this.e2.evalInt(p);
            case Token_Op_Sub: return this.e1.evalInt(p) - this.e2.evalInt(p);
            case Token_Op_Mul: return this.e1.evalInt(p) * this.e2.evalInt(p);
            case Token_Op_Div: return this.e1.evalInt(p) / this.e2.evalInt(p);
            default: throw `error op ${this.op}`
        }
    }
    evalDouble(p: T): number {
        switch (this.op) {
            case Token_Op_Add: return this.e1.evalDouble(p) + this.e2.evalDouble(p);
            case Token_Op_Sub: return this.e1.evalDouble(p) - this.e2.evalDouble(p);
            case Token_Op_Mul: return this.e1.evalDouble(p) * this.e2.evalDouble(p);
            case Token_Op_Div: return this.e1.evalDouble(p) / this.e2.evalDouble(p);
            default: throw `error op ${this.op}`
        }
    }
    forEach(func: (a: FormulaAst<T>) => void) {
        this.e1.forEach(func)
        this.e2.forEach(func)
    }

}

class FunctionCall<T> implements FormulaAst<T>{
    constructor(
        public name: string,
        public paramList: FormulaAst<T>[],
    ) { }

    evalInt(p: T): number {
        switch (this.name) {
            case "Max": return Math.max(...this.paramList.map(e => e.evalInt(p)))
            case "Min": return Math.min(...this.paramList.map(e => e.evalInt(p)))
            default: throw `error function ${this.name}`
        }
    }
    evalDouble(p: T): number {
        switch (this.name) {
            case "Max": return Math.max(...this.paramList.map(e => e.evalDouble(p)))
            case "Min": return Math.min(...this.paramList.map(e => e.evalDouble(p)))
            default: throw `error function ${this.name}`
        }
    }
    forEach(func: (a: FormulaAst<T>) => void) {
        this.paramList.forEach(e => e.forEach(func))
    }
}

const opPri: Map<any, number> = new Map(
    [
        [Token_Op_Add, 1],
        [Token_Op_Sub, 1],
        [Token_Op_Mul, 2],
        [Token_Op_Div, 2],
    ]
);

class Token_To_Parse {
    constructor(public list: any[]) { }
}

// 语法分析
class Parser {

    static generate<T>(str: string, symbolList: string[], subSymbolList: string[]): FormulaAst<T> {
        const parse = (s: any[]) => {
            // console.log(s)
            const f = s[0]
            if (s.length === 1) {
                if (f instanceof Token_Int) {
                    return new IntValue(f.value)
                } else if (f instanceof Token_Double) {
                    return new DoubleValue(f.value)
                } else if (f instanceof Token_Symbol) {
                    return new SymbolValue(f.key)
                } else if (f instanceof Token_BinarySymbol) {
                    return new BinarySymbolValue(f.k1, f.k2)
                } else if (f instanceof Token_To_Parse) {
                    return parse(f.list)
                } else {
                    throw new Error(`解析失败 ${s}`)
                }
            } else if (s.some(t => t instanceof Token_FunctionCall)) {
                const fCallIndex = s.findIndex(t => t instanceof Token_FunctionCall)
                const rIndex = this.findParentheses(s, fCallIndex + 1)
                if (fCallIndex === 0 && rIndex === s.length - 1) {
                    // 直接解析为fun
                    const fun: Token_FunctionCall = s[0]
                    const param = s.slice(2, s.length - 1)
                    const pList: any[][] = []
                    let i = 0
                    param.forEach(t => {
                        if (pList.length === i) pList.push([])
                        if (t === Token_Comma) {
                            i++
                        } else {
                            pList[i].push(t)
                        }
                    })
                    return new FunctionCall(fun.name, pList.map(list => parse(list)))
                } else {
                    let res = [new Token_To_Parse(s.slice(fCallIndex, rIndex + 1))]
                    if (fCallIndex > 0) {
                        res = s.slice(0, fCallIndex).concat(res)
                    }
                    if (rIndex < s.length - 1) {
                        res = res.concat(s.slice(rIndex + 1, s.length))
                    }
                    return parse(res)
                }
            } else if (s.indexOf(Token_Parentheses_Left) > -1) {
                const lIndex = s.indexOf(Token_Parentheses_Left)
                const rIndex = this.findParentheses(s, lIndex);
                const toParse = new Token_To_Parse(s.slice(lIndex + 1, rIndex));
                let res = [toParse]
                if (lIndex > 0) {
                    res = s.slice(0, lIndex).concat(res)
                }
                if (rIndex < s.length - 1) {
                    res = res.concat(s.slice(rIndex + 1, s.length))
                }
                return parse(res)
            } else if (s.length === 3) {
                return new BinaryOperation(parse([s[0]]), s[1], parse([s[2]]))
            } else {
                const maxPri = Math.max(...s
                    .map(t => opPri.get(t))
                    .filter(t => t !== undefined))
                const i = s.findIndex(t => opPri.get(t) === maxPri);
                let res = [new Token_To_Parse([s[i - 1], s[i], s[i + 1]])]
                if (i > 1) {
                    res = s.slice(0, i - 1).concat(res)
                }
                if (i < s.length - 2) {
                    res = res.concat(s.slice(i + 2, s.length))
                }
                return parse(res)
            }
        }
        const tokenList = (new Lexer(str, symbolList, subSymbolList)).generate()
        // console.log(tokenList)
        return parse(tokenList)
    }

    private static findParentheses(s: any[], lIndex: number) {
        let h = 1
        let e = 0
        let i = lIndex
        while (h != e) {
            i += 1
            if (s[i] == Token_Parentheses_Left) h += 1
            else if (s[i] == Token_Parentheses_Right) e += 1
        }
        return i
    }

}

