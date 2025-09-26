export default abstract class State {
    protected node:cc.Node
    protected speed:number = 500;
    constructor(node:cc.Node){
        this.node = node;
    }

    abstract enter():void;

    abstract execute(dt:number):void;

    abstract exit():void;

    moveToPosX(dt, posX):boolean{
        let dist = 0;
        let len = this.node.x - posX;
        if(Math.abs(len) < 0.1) return true;

        if(len < 0){
            dist = dt * this.speed;
            if(dist + len > 0) dist = -len; 
        } else {
            dist = dt * -this.speed;
            if(dist - len > 0) dist = len;
        }
        this.node.x += dist;
        return false;
    }
}