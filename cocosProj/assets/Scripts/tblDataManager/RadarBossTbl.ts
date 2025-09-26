import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarBossTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public Name :string;
	/**名称*/
	public text1 :string;
	/**资源*/
	public Img :string;
	/**品质*/
	public Quality :number;
	/**攻击*/
	public Attack :number;
	/**谈判能力*/
	public Negotiation :number;
	/**命中*/
	public Hit :number;
	/**闪避*/
	public Agility :number;
	/**暴击*/
	public Crit :number;
	/**暴击抗性*/
	public crit_immune :number;
	/**增伤*/
	public damage_enforce :number;
	/**减伤*/
	public Defend :number;
	/**暴击伤害倍率*/
	public crit_damage :number;
	/**暴击伤害减少*/
	public cirt_resistance :number;
	/**战斗技能*/
	public skills :number[]=[];
	/**战斗力*/
	public SkillPow :number;
	/**称号等级*/
	public level :number;
	/**奖励*/
	public reward :number[]=[];
	/**刷新权重*/
	public weight :number;
	/**体力消耗*/
	public cost :number;
	/**组队额外奖励*/
	public ExtraReward :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Img=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Quality=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Attack=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Negotiation=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Hit=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Agility=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Crit=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.crit_immune=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.damage_enforce=parseInt(strs[11]);
		}
		
		if(str[12]!=null)
		{
			this.Defend=parseInt(strs[12]);
		}
		
		if(str[13]!=null)
		{
			this.crit_damage=parseInt(strs[13]);
		}
		
		if(str[14]!=null)
		{
			this.cirt_resistance=parseInt(strs[14]);
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.skills.push(parseInt(ss[i]));
			}
		}
		
		if(str[16]!=null)
		{
			this.SkillPow=parseInt(strs[16]);
		}
		
		if(str[17]!=null)
		{
			this.level=parseInt(strs[17]);
		}
		
		if(str[18]!=null)
		{
			
			var ss :string[] = strs[18].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[19]!=null)
		{
			this.weight=parseInt(strs[19]);
		}
		
		if(str[20]!=null)
		{
			this.cost=parseInt(strs[20]);
		}
		
		if(str[21]!=null)
		{
			
			var ss :string[] = strs[21].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ExtraReward.push(parseInt(ss[i]));
			}
		}
	}


	public create():RadarBossTbl
	{
		return new RadarBossTbl();
	}
}