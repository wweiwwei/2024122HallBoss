import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarBattleTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**队伍名称*/
	public name :string;
	/**队伍名称*/
	public text :string;
	/**攻击力系数*/
	public attackRate :number;
	/**血量系数万分比*/
	public lifeRate :number;
	/**敌人阵容*/
	public enemyStaff :number[]=[];
	/**玩家可上阵人数限制*/
	public limit :number;
	/**战斗奖励*/
	public rewards :number[]=[];
	/**刷出该队伍的任务星级*/
	public star :number;
	/**出现权重*/
	public weight :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.attackRate=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.lifeRate=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.enemyStaff.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.limit=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewards.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.star=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.weight=parseInt(strs[9]);
		}
	}


	public create():RadarBattleTbl
	{
		return new RadarBattleTbl();
	}
}