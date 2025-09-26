
/** 
 * 位运算工具
 * 注意在js中进行位运算并不高效，js中所有数字默认为64位浮点数，进行位运算需要先将数字转换为int32
 * 部分数组使用位来表示可以更加简洁，但不要为了提升效率使用位运算
 * */
export default class BitTool {

    /** 
     * 某一位是不是1
     * 例如6的二进制表示是110，bitIs1(6,0)返回false，bitIs1(6,1)返回true，bitIs1(6,3)返回false
     * @param n 需要解析的数字
     * @param index 需要测试的位，可用值为0-30
     * @return 测试的位是不是1
     */
    static bitIs1(n: number, index: number): boolean {
        return (n >> index & 1) > 0
    }

    /** 
     * 统计1的个数
     * 例如6的二进制表示是110，一共两个1，则返回2
     * @param n 需要解析的数字
     * @return 数字中由多少个1，不考虑正负数，结果在0-31之间
     */
    static bitCount1(n: number): number {
        let res = 0
        for (let i = 0; i < 31; i++) {
            if ((n >> i & 1) > 0) res++
        }
        return res
    }

    /** 
     * 转化为1的index的数组
     * 例如6的二进制表示是110，则返回的数组为[1,2]
     * 例如3的二进制表示为11，则返回数组为[0,1]
     * @param n 需要解析的数字
     * @return 包含1的index的数组
     */
    static to1IndexList(n: number): number[] {
        const res = []
        for (let i = 0; i < 31; i++) {
            if ((n >> i & 1) > 0) res.push(i)
        }
        return res
    }

    /** 
     * 转换为布尔值数组
     * 例如6的二进制表示是110，则返回的数组为[false,true,true,false,false...]
     * 例如3的二进制表示为11，则返回数组为[true,true,false,false,false...]
     * @param n 需要解析的数字
     * @return 布尔值数组，数组长度为31
     */
    static toBooleanList(n: number): boolean[] {
        const res = []
        for (let i = 0; i < 31; i++) {
            if ((n >> i & 1) > 0) res.push(true)
            else res.push(false)
        }
        return res
    }

}