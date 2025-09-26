import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class AreanaDailyRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**排名范围*/
	public Rank :number[]=[];
	/**金币*/
	public Coin :number;
	/**钻石*/
	public Diamond :number;
	/**物品*/
	public Item :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Rank.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.Coin=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Diamond=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
	}


	public create():AreanaDailyRewardTbl
	{
		return new AreanaDailyRewardTbl();
	}
}