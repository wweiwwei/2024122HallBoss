import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BossOrderTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**物品id*/
	public ItemId :number;
	/**解锁等级*/
	public UnlockLv :number[]=[];
	/**阶段*/
	public Stage :number;
	/**数量范围*/
	public CountRange :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ItemId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockLv.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Stage=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.CountRange=parseInt(strs[4]);
		}
	}


	public create():BossOrderTbl
	{
		return new BossOrderTbl();
	}
}