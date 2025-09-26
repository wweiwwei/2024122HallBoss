import MapBase from "../../Scripts/Components/UI/ChallengePass/MapBase";
import EventName from "../../Scripts/Config/EventName";
import ChallengePassManager from "../../Scripts/DataManager/ChallengePassManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { ChallengePassInfoTbl } from "../../Scripts/tblDataManager/ChallengePassInfoTbl";
import { ChallengePassMapTbl } from "../../Scripts/tblDataManager/ChallengePassMapTbl";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;

@ccclass
@menu("Window/ChallengePassWindow")
export default class ChallengePassWindow extends BaseWindow {
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Prefab) basePrefab: cc.Prefab = null;
    @property(cc.Label) mapLbl: cc.Label = null;
    // @property(cc.Animation) passAnim: cc.Animation = null;
    @property(cc.Button) hangupRwdBtn: cc.Button = null;
    private curTbl: ChallengePassInfoTbl = null;

    start() {
        this.setChapterVisible();
    }

    onShown() {
        this.node.active = true
        this.refTip()
    }

    onHide() {
        this.node.active = false
    }
    onHangupRewardClick() {
        WindowHelper.s_instance.openWnd('HangupRewardWindow', null, [{ mode: 'challengepass' }])
    }
    @message([EventName.refChallengePassHangupReward])
    refTip() {
        this.hangupRwdBtn.node.getChildByName('redTip').active = ChallengePassManager.s_instance.getHangupReward().length > 0;
    }
    private *_getItemGenerator(index: number) {
        if (index < 1 || this.contentNode.getChildByName(`Chapter${index}`) != null) return;
        let tbls = ChallengePassManager.s_instance.getRoadMap();
        let chapter = tbls[index];
        if (chapter == null) return;
        let id = index * 1000;
        const posY = [-660, -585, -660, -585, -660];
        const zIndex = [2, 1, 4, 3, 4]
        const directions = [[-1, -1, 2, -1, 3, 5, 6, -1],
        [7, 1, 2, 3, 5, -1, 6, -1],
        [1, -1, 2, -1, 3, 5, 6, 7],
        [7, 1, 2, 3, 5, -1, 6, -1],
        [1, -1, 2, -1, -1, -1, 6, 7]];

        let mapNode = new cc.Node();
        mapNode.width = 800;
        mapNode.height = cc.winSize.height;
        mapNode.name = `Chapter${index}`;
        this.contentNode.removeAllChildren();
        this.contentNode.addChild(mapNode);

        for (var i = 0; i < chapter.length; ++i) {
            let tbl: ChallengePassMapTbl = chapter[i];
            for (var j = 0; j < 5; ++j) {
                if (tbl[`Col0${j}`] == null || tbl[`Col0${j}`] == "") continue;
                yield this._initItem(tbl, j, directions, chapter, i, id, mapNode, posY, zIndex);
            }
        }
    }

    private minMapId = -1;
    private curI = 0
    private curJ = 0

    private _initItem(tbl, j, directions, chapter, i, id, mapNode, posY, zIndex) {
        let info = tbl[`Col0${j}`].split("|");
        let node = cc.instantiate(this.basePrefab);
        let result = [];

        let myI = i;
        let myJ = j;
        if (info[0] == 0) {
            let detect = directions[j];
            var angles = [];
            if (chapter[i - 1]) {
                if (j > 0 && chapter[i - 1][`Col0${j - 1}`].length > 0) angles.push(7);
                if (chapter[i - 1][`Col0${j}`].length > 0) angles.push(6);
                if (j < 4 && chapter[i - 1][`Col0${j + 1}`].length > 0) angles.push(5);
            }

            if (j > 0 && tbl[`Col0${j - 1}`].length > 0) angles.push(0);
            if (j < 4 && tbl[`Col0${j + 1}`].length > 0) angles.push(4);

            if (chapter[i + 1]) {
                if (j < 4 && chapter[i + 1][`Col0${j + 1}`].length > 0) angles.push(3);
                if (chapter[i + 1][`Col0${j}`].length > 0) angles.push(2);
                if (j > 0 && chapter[i + 1][`Col0${j - 1}`].length > 0) angles.push(1);
            }

            for (let idx = 0; idx < angles.length; ++idx) {
                if (detect[angles[idx]] > -1) {
                    result.push(detect[angles[idx]]);
                }
            }


        } else if (info[2]) {
            id = info[2];
            let curlv = ChallengePassManager.s_instance.getData().curLv;
            let curTbl = ChallengePassManager.s_instance.getBattleMap(curlv);
            if (id == curTbl.id) {
                this.curI = i;
                this.curJ = j;
                this.minMapId = tbl.id
            }
        }

        let tData = {
            curMapId: tbl.id,
            minMapId: this.minMapId,
            curI: this.curI,
            curJ: this.curJ,
            myI: myI,
            myJ: myJ,
        }

        node.getComponent(MapBase).init(info, result, id, this.curTbl, tData);
        mapNode.addChild(node);
        node.zIndex = (50 - i * 5) + zIndex[j];
        let endX = j * 170 - 330;
        let endY = i * 145 + posY[j];
        let time = 0.1 * (i + 1) + (j + 1) * 0.05
        node.active = false;

        node.setScale(0.95, 1.2);
        cc.tween(node)
            .to(0.1 * time, { x: endX, y: cc.winSize.height + endY }).call(() => {
                node.active = true;
            })
            .to(0.8 * time, { y: endY - node.height }, { easing: 'sineInOut' })
            .call(() => {
                this.puddingEffect(node, 0);
            })
            .start();
    }

    public puddingEffect(_mNode: cc.Node, isdelay: number = 0, _cb?: Function): void {
        let t = cc.tween;
        t(_mNode)
            // .delay(isdelay)
            .to(2 / 30, { scaleX: 1.15, scaleY: 0.95 }, { easing: 'sineInOut' })
            .to(3 / 30, { scaleX: 0.95, scaleY: 1.2 }, { easing: 'sineInOut' })
            .to(3 / 30, { scaleX: 1, scaleY: 1 }, { easing: 'sineInOut' })

            // .parallel(
            //     t().to(.06, { scaleX: 1.15, scaleY: 0.95, y: endY * 0.8 }, { easing: 'sineInOut' }),
            //     t().then(cc.fadeIn(.06))
            // )
            // .parallel(
            //     t().to(.12, { scaleX: 0.95, scaleY: 1.2, y: endY * 1 }, { easing: 'sineInOut' }),
            //     t().then(cc.fadeIn(.12))
            // )
            // .parallel(
            //     t().to(.07, { scaleX: 1, scaleY: 1 }, { easing: 'sineInOut' }),
            //     t().then(cc.fadeIn(.07))
            // )
            // .parallel(
            //     t().to(.07, { scaleX: 1.1, scaleY: 0.95 }),
            //     t().then(cc.fadeIn(.07))
            // )
            // .parallel(
            //     t().to(.07, { scaleX: 1, scaleY: 1 }),
            //     t().then(cc.fadeIn(.07))
            // )
            // .call(() => {
            //     if (_cb) _cb();
            // })
            .start()
    }

    /**
    *  实现分帧加载
    */
    async framingLoad(index) {
        await this.executePreFrame(this._getItemGenerator(index), 1);
    }

    /**
     * 分帧执行 Generator 逻辑
     *
     * @param generator 生成器
     * @param duration 持续时间（ms）
     *          每次执行 Generator 的操作时，最长可持续执行时长。
     *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
     */
    private executePreFrame(generator: Generator, duration: number) {
        return new Promise<void>((resolve, reject) => {
            let gen = generator;
            // 创建执行函数
            let execute = () => {

                // 执行之前，先记录开始时间戳
                let startTime = new Date().getTime();

                // 然后一直从 Generator 中获取已经拆分好的代码段出来执行
                for (let iter = gen.next(); ; iter = gen.next()) {

                    // 判断是否已经执行完所有 Generator 的小代码段
                    // 如果是的话，那么就表示任务完成
                    if (iter == null || iter.done) {
                        resolve();
                        return;
                    }

                    // 每执行完一段小代码段，都检查一下是否
                    // 已经超过我们分配给本帧，这些小代码端的最大可执行时间
                    if (new Date().getTime() - startTime > duration) {

                        // 如果超过了，那么本帧就不在执行，开定时器，让下一帧再执行
                        this.scheduleOnce(() => {
                            execute();
                        });
                        return;
                    }
                }
            };

            // 运行执行函数
            execute();
        });
    }

    setChapterVisible() {
        let curlv = ChallengePassManager.s_instance.getData().curLv;
        this.curTbl = ChallengePassManager.s_instance.getBattleMap(curlv);
        // let chapterStrList =
        this.mapLbl.string = this.curTbl.MapName;
        this.framingLoad(this.curTbl.Chapter);
    }

    //预留章节切换的动画
    @message([EventName.ChallengeBattleWin])
    showAnimation() {
        let curlv = ChallengePassManager.s_instance.getData().curLv;
        let tbl = ChallengePassManager.s_instance.getBattleMap(curlv);
        if (tbl.Chapter != this.curTbl.Chapter) {
            // this.passAnim.node.active = true;
            // this.passAnim.play(null, 0);
            this.scheduleOnce(this.setChapterVisible.bind(this), 1);
            // this.scheduleOnce(function () {
            //     this.passAnim.node.active = false;
            // }.bind(this), 2.6);
        }
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.ChallengePassWindow);
    }

}