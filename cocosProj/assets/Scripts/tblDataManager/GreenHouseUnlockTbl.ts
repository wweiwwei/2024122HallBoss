import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class GreenHouseUnlockTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**类型*/
	public type :number;
	/**前置*/
	public pre :number;
	/**序号*/
	public index :number;
	/**解锁消耗*/
	public cost :number[]=[];
	/**解锁等级*/
	public unlockLv :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.type=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.pre=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.index=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.cost.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.unlockLv=parseInt(strs[5]);
		}
	}


	public create():GreenHouseUnlockTbl
	{
		return new GreenHouseUnlockTbl();
	}
}