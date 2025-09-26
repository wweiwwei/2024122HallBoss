
const { ccclass, property } = cc._decorator;

@ccclass
export default class MainTween extends cc.Component {


    start(): void {
        cc.tween(this.node)
            .repeatForever(
                cc.tween(this.node)
                    .by(0.5, { position: cc.v2(0, 15) })
                    .by(0.5, { position: cc.v2(0, -15) })
            )
            .start()
    }



}
