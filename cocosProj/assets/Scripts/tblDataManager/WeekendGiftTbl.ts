import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class WeekendGiftTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**礼包名称*/
	public packName :string;
	/**礼包名称*/
	public text :string;
	/**解锁条件*/
	public unlock :number;
	/**奖励物品*/
	public reward :number[]=[];
	/**充值Id*/
	public packageId :number;
	/**每日可购买次数*/
	public Limit :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.packName=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.unlock=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.packageId=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Limit=parseInt(strs[6]);
		}
	}


	public create():WeekendGiftTbl
	{
		return new WeekendGiftTbl();
	}
}