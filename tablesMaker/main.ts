import { taskList } from "./src/Config"

const readLine = require("readline-sync")
const main = () => {
    console.log("==================选择操作==================")
    taskList.forEach((v, i) => {
        console.log(i, v.label)
    })
    console.log("请输入对应的编号并回车")
    const index = readLine.question()
    const res = taskList[Number(index)].func()
    if (res instanceof Promise) {
        res.then(r => {
            console.log("==================操作结束==================");
            main()
        }
        )
    } else {
        console.log("==================操作结束==================");
        main()
    }
}

main()
