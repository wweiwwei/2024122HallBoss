

export namespace Model {
    export let allNodePool = {
        ItemPool: null,
        daoPool: null,
    }

    export let StartPoint = [-1, -1];
    export let NowColor = -1;
    export let LastPoint = [-1, -1];
    export let TouchStepList = [];
    export let TouchColor = -1;
    export let TouchColorNum = 0;
    export let TunelNum = [];
    export let starNum = 1;
    export let MoveType = 0;
    export let LastMoveType = 0;
    export let levelConfig = {
        "levelNum": 1,
        "chipList": [
            { "point": [[1, 6], [0, 6], [0, 0], [2, 0]], "color": "1" },
            { "point": [[3, 0], [6, 0], [6, 6], [2, 6]], "color": "2" },
            { "point": [[2, 4], [5, 4], [5, 3]], "color": "3" },
            { "point": [[2, 5], [1, 5], [1, 1], [2, 1]], "color": "4" },
            { "point": [[3, 5], [5, 5]], "color": "5" },
            { "point": [[2, 3], [2, 2], [3, 2], [3, 1], [5, 1], [5, 2]], "color": "6" },
            { "point": [[3, 3], [4, 3], [4, 2]], "color": "7" }]
    }
    //初始化对象池
    export function initNodePool() {
        for (let i in Model.allNodePool) {
            Model.allNodePool[i] = new cc.NodePool;
        }
    }

    //设置步骤
    export function setStep(color, x, y) {
        if (color == -1) return;
        if (!Model.TouchStepList[color]) Model.TouchStepList[color] = []
        Model.TouchStepList[color].push({ x: x, y: y })
    }

    //移除步骤
    export function removeStep(color, x, y) {
        if (color == -1) return;
        if (!Model.TouchStepList[color]) Model.TouchStepList[color] = []
        for (let i = 0; i < Model.TouchStepList[color].length; i++) {
            const step = Model.TouchStepList[color][i];
            if (step.x == x && step.y == y) {
                Model.TouchStepList[color].splice(i, Model.TouchStepList[color].length - i);
                return;
            }
        }
    }

    export function reSetStepList() {
        Model.TouchStepList = [];
    }

    export function get(name) {
        if (Model.allNodePool[name]) {
            if (Model.allNodePool[name].size() <= 1) {
                let node = Model.allNodePool[name].get()
                Model.allNodePool[name].put(cc.instantiate(node));
                Model.allNodePool[name].put(node);
            }
            return Model.allNodePool[name].get()
        }
        return null
    }

    export function resetNodePool() {
        for (let i in Model.allNodePool) {
            Model.allNodePool[i].clear();
        }
    }

    export function showSec(sec) {
        if (sec < 0) {
            sec = 0;
        }
        let hour, minute, second;
        hour = Math.floor(sec / 3600);
        minute = Math.floor(sec % 3600 / 60);
        second = Math.floor(sec % 60);
        if (hour < 10) {
            hour = '0' + hour
        }
        if (minute < 10) {
            minute = '0' + minute
        }
        if (second < 10) {
            second = '0' + second
        }
        return hour + "h " + minute + 'm ' + second + "s";
    }

    //返回区间里面的随机值
    export function getQuRandom(min, max) {
        let num = max - min;
        let random = min + Math.random() * num;
        let num2 = Math.round(random * 100) / 100;
        return num2;
    }

    //返回区间里面的随机值
    export function getQuRandomInt(min, max) {
        let num = max - min;
        let random = min + Math.floor(Math.random() * (num + 1));
        return random;
    }


    export function getDMS(sec: number): string {
        let s: any = sec % 60
        let m: any = Math.floor(sec % 3600 / 60)
        let h: any = Math.floor(sec / 3600)
        if (s < 10) s = "0" + s
        if (m < 10) m = "0" + m
        return `${h}h ${m}m ${s}s`;
    }

    export function getMS(sec: number): string {
        let s: any = sec % 60
        let m: any = Math.floor(sec % 3600 / 60)
        if (s < 10) s = "0" + s
        if (m < 10) m = "0" + m
        return `${m}m ${s}s`;
    }

    /**
     * 随机获取数组元素并从数组删除
     * @param arr 
     */
    export function randomPop(arr: Array<any>) {
        let n = Math.random() * arr.length | 0;
        return arr.splice(n, 1)[0];
    }

    export function getLineNum(list) {
        let lineNum = 0
        list.forEach((chip) => {
            chip.point.forEach((point) => {
                if (point[0] > lineNum) lineNum = point[0];
                if (point[1] > lineNum) lineNum = point[1];
            })
        })
        return lineNum + 1;
    }

    /** 屏幕震动效果 */
    export function createShockEff(pLayer, nStopTime?) {
        if (!pLayer) {
            return;
        }
        var pTag = 666;
        if (pLayer.getActionByTag(pTag)) {
            return;
        }
        pLayer.save_layer_pos = cc.v2(pLayer.x, pLayer.y);

        var action = cc.repeatForever(cc.sequence(
            cc.moveBy(0.03, cc.v2(4, 4)),
            cc.moveBy(0.06, cc.v2(-8, -8)),
            cc.moveBy(0.03, cc.v2(4, 4))
        ));
        action.setTag(pTag);
        pLayer.runAction(action);
        if (!nStopTime) {
            nStopTime = 1.0;
        }

        setTimeout(() => {
            pLayer.stopActionByTag(pTag);
            pLayer.x = pLayer.save_layer_pos.x;
            pLayer.y = pLayer.save_layer_pos.y;
        }, nStopTime * 1000);
    }
}
