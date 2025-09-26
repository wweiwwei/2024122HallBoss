const { ccclass, property } = cc._decorator;

@ccclass
export default class missionName extends cc.Component {
    @property(cc.Node) missionNameNode: cc.Node = null;

    init(str: string) {
        this.missionNameNode.stopAllActions();
        this.missionNameNode.getComponent(cc.Label).string = str;

        this.scheduleOnce(() => {
            if (this.missionNameNode.width > 148.5) {
                this.missionNameNode.position = cc.v2(this.missionNameNode.width / 2, 0);
                // 播放字体滚动
                let tweee = cc.tween()
                    .to(3, { position: cc.v2(-this.missionNameNode.width / 2, 0) })
                    .to(3, { position: cc.v2(this.missionNameNode.width / 2, 0) })
                cc.tween(this.missionNameNode)
                    .repeatForever(tweee)
                    .start()
            } else {
                this.missionNameNode.position = cc.v2();
            }
        }, 0.1)
    }


}
