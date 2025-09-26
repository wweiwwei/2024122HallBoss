
export default class Queue<T>{

    private head:LinkNode<T>;
    private tail:LinkNode<T>;
    private size:number;

    constructor(){
        this.head = new LinkNode(null,null);
        this.tail = this.head;
        this.size = 0;
    }

    enqueue(e:T){
        this.size++;
        this.tail.next = new LinkNode(null,e);
        this.tail = this.tail.next;
    }

    dequeue(){
        this.size--;
        const val = this.head.next.val;
        this.head.next = this.head.next.next;
        if(this.size===0){
            this.tail = this.head;
        }       
        return val;
    }

    getSize(){
        return this.size;
    }

    isEmpty(){
        return !this.size;
    }

}

class LinkNode<T>{
    constructor(
        public next:LinkNode<T>,
        public val:T
    ){}
}