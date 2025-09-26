import Table from "./Table";

export default class ArrayTool {
    /**
    * 获取数组中的随机元素，如果是空数组返回null
    * 
    */
    public static getRandomElement<T>(arr: Array<T>) {
        if (arr.length === 0) return null;
        const index = Math.floor(arr.length * Math.random());
        return arr[index]
    }

    /**
    * 将对象转换为数组
    * 
    */
    public static ObjectToArray(obj: Object) {
        const res = [];
        Object.keys(obj).forEach((key) => {
            res.push(obj[key]);
        })
        return res
    }

    public static ObjectForEach<V>(obj: { [key: string | number]: V },
        callback: (value: V, key: string) => void)
        : void {
        Object.keys(obj).forEach((key) => {
            callback(obj[key], key);
        })
    }

    public static ObjectFilter<V>(obj: { [key: string | number]: V },
        callback: (value: V, key: string) => boolean)
        : { [key: string | number]: V } {
        const res: { [key: string | number]: V } = {};
        Object.keys(obj).forEach((key) => {
            if (callback(obj[key], key)) {
                res[key] = obj[key];
            }
        })
        return res;
    }

    public static ObjectMap<V, T>(obj: { [key: string | number]: V },
        callback: (value: V, key: string) => T)
        : { [key: string | number]: T } {
        const res: { [key: string | number]: T } = {};
        Object.keys(obj).forEach((key) => {
            res[key] = callback(obj[key], key);
        })
        return res;
    }

    public static ObjectSome<V, T>(obj: { [key: string | number]: V },
        callback: (value: V, key: string) => T)
        : boolean {
        return Object.keys(obj).some((key) => {
            return callback(obj[key], key);
        })
    }

    public static ObjectEvery<V, T>(obj: { [key: string | number]: V },
        callback: (value: V, key: string) => T)
        : boolean {
        return Object.keys(obj).every((key) => {
            return callback(obj[key], key);
        })
    }

    public static ConcatArrays<T>(arrs: T[][]) {
        let result: T[] = []
        arrs.forEach(arr => {
            result = result.concat(arr);
        })
        return result;
    }

    public static ShuffleArray<T>(arr: Array<T>) {
        for (let i = 1; i < arr.length; i++) {
            const random = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[random]] = [arr[random], arr[i]];
        }
    }

    public static Remove<T>(arr: Array<T>, element: T) {
        const index = arr.indexOf(element);
        if (index > -1) {
            arr.splice(index, 1);
            return true;
        } else {
            return false;
        }
    }

    public static RemoveAll<T>(arr: Array<T>, element: T) {
        while (ArrayTool.Remove(arr, element)) {

        }
    }

    public static replace<T>(arr: Array<T>, element: T, replace: T) {
        const index = arr.indexOf(element)
        if (index > -1) {
            arr[index] = replace;
        }
    }

    /**
    * 按照offset向右移动数组的元素，末尾的元素会被移动到开头，offset为负数时左移
    * 
    */
    public static Move<T>(arr: Array<T>, offset: number) {
        if (arr.length === 0) return arr;

        let off = Math.floor(offset);
        off = off % arr.length;
        off = off < 0 ? off + arr.length : off;
        if (off === 0) return arr;

        const subArr = arr.slice(arr.length - off);
        for (let i = arr.length - off - 1; i >= 0; i--) {
            arr[i + off] = arr[i];
        }
        subArr.forEach((e, index) => {
            arr[index] = e;
        })

        return arr
    }

    public static subWithArray<T>(arr: T[], Subtrahend: T[]) {
        const copyArr = arr.map(e => e);
        Subtrahend.forEach(e => {
            ArrayTool.RemoveAll(copyArr, e);
        })
        return copyArr;
    }

    public static subWithIndex<T>(arr: T[], SubtrahendIndex: number[], tempReplace: T) {
        const copyArr = arr.map(e => e);
        SubtrahendIndex.forEach(index => {
            copyArr[index] = tempReplace;
        })
        ArrayTool.RemoveAll(copyArr, tempReplace);
        return copyArr;
    }

    public static findIndex<T>(arr: T[], Target: T[]) {
        const res: number[] = [];
        Target.forEach(t => {
            res.push(arr.indexOf(t));
        })
        return res;
    }

    public static getMaxElementIndex(arr: number[]) {
        if (arr.length === 0) return {
            maxElement: 0,
            maxIndex: -1
        }
        let max = arr[0];
        let maxIndex = 0;
        arr.forEach((n, index) => {
            if (n > max) {
                max = n;
                maxIndex = index
            }
        })
        return {
            maxElement: max,
            maxIndex: maxIndex
        }
    }

    public static getMinElementIndex(arr: number[]) {
        if (arr.length === 0) return {
            minElement: 0,
            minIndex: -1
        }
        let min = arr[0];
        let minIndex = 0;
        arr.forEach((n, index) => {
            if (n < min) {
                min = n;
                minIndex = index
            }
        })
        return {
            minElement: min,
            minIndex: minIndex
        }
    }

    public static randomSlice<T>(arr: T[], count: number) {
        const indexArr = arr.map((a, i) => i);
        const resultIndexs: number[] = [];
        for (let i = 0; i < count; i++) {
            const rdindex = Math.floor(indexArr.length * Math.random());
            resultIndexs.push(indexArr.splice(rdindex, 1)[0]);
        }
        return resultIndexs.map(i => arr[i]);
    }

    // 小数随机返回
    public static randomFloat(min: number | number[], max?: number): number {
        if (Array.isArray(min) && typeof max == "undefined") {
            max = min[1];
            min = min[0];
        }
        let ratio = Math.random();
        return <number>min + (max - <number>min) * ratio;
    }

    /**随机一个范围 min~max 的整数      
     * @param min 范围的最小值，或者一个2元素的数组  
     * @param max 范围的最大值，或者为空  
     * @example
     * GNum.randomInt(1, 10);
     * GNum.randomInt([1, 10]);
     */
    public static randomInt(min: number | number[], max?: number) {
        if (Array.isArray(min) && typeof max == "undefined") {
            max = min[1];
            min = min[0];
        }
        return Math.floor(Math.random() * (max - <number>min + 1)) + <number>min;
    }

    /**
    * 将数组按照key进行groupby
    * 
    */
    public static groupBy<T, K>(arr: T[], keyFunc: (e: T) => K): Map<K, T[]> {
        const map = new Map<K, T[]>();
        arr.forEach(e => {
            const key = keyFunc(e);
            if (!map.has(key)) {
                map.set(key, []);
            }
            map.get(key).push(e);
        })
        return map;
    }

    /**
    * 将数组按照特定尺寸分成固定大小块
    * 
    */
    public static chuncked<T>(arr: T[], size: number): T[][] {
        const res: T[][] = [];
        arr.forEach((v, i) => {
            if (i % size === 0) {
                res.push([]);
            }
            res[res.length - 1].push(v);
        })
        return res;
    }

    /**
    * 根据权重返回数组里面的元素，要求arr1和arr2数组长度一样
    * @param arr1 产生随机结果的数组
    * @param arr2 控制权重的数组，要求arr2元素个数和arr1元素个数对应
    */
    public static randomByWeight(arr1: any[], arr2: any[]): any {
        if (arr1.length != arr2.length) {
            console.warn("random2输入不合法: arr1.length != arr2.length");
            return null;
        }
        let sum = 0;
        let factor = 0;
        let random = Math.random();
        for (let i = arr2.length - 1; i >= 0; i--) {
            sum += arr2[i]; // 统计概率总和
        };
        random *= sum; // 生成概率随机数
        for (let i = arr2.length - 1; i >= 0; i--) {
            factor += arr2[i];
            if (random <= factor)
                return arr1[i];
        };
        return null;
    }
    
    public static randomEnum<T>(anEnum: T): T[keyof T] {
        const enumValues = Object.keys(anEnum).map(n => Number.parseInt(n)).filter(m => !Number.isNaN(m)) as unknown as T[keyof T][];
        const randomIndex = Math.floor(Math.random() * enumValues.length);
        const randomEnumValue = enumValues[randomIndex];
        return randomEnumValue;
    }

    public static makeIndexMap<K, V>(tbls: V[] | { [id: number]: V }, keyFunc: (tbl: V) => K): Map<K, V> {
        let arr: V[] = [];
        if (tbls instanceof Array) {
            arr = tbls;
        } else {
            arr = ArrayTool.ObjectToArray(tbls);
        }
        const res = new Map();
        arr.forEach(t => res.set(keyFunc(t), t))
        return res;
    }

    public static makeIndexTable<R, C, V>(tbls: V[] | { [id: number]: V }, keyFunc: (tbl: V) => [R, C]): Table<R, C, V> {
        let arr: V[] = [];
        if (tbls instanceof Array) {
            arr = tbls;
        } else {
            arr = ArrayTool.ObjectToArray(tbls);
        }
        const res = new Table<R, C, V>();
        arr.forEach(t => {
            const v = keyFunc(t)
            res.put(v[0], v[1], t)
        })
        return res;
    }
}