import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class TowerChallengeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**塔层数*/
	public TowerLv :number;
	/**敌人*/
	public Staff :number[]=[];
	/**道具奖励*/
	public Item :number[]=[];
	/**挂机必得奖励*/
	public HangupReward :number[]=[];
	/**挂机随机奖励*/
	public RandomReward :number[]=[];
	/**随机奖励概率*/
	public RandomProbability :number[]=[];
	/**玩家可上阵人数限制*/
	public limit :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.TowerLv=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Staff.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.HangupReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RandomReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RandomProbability.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.limit=parseInt(strs[7]);
		}
	}


	public create():TowerChallengeTbl
	{
		return new TowerChallengeTbl();
	}
}