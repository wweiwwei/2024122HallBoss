import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MonsterTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public Name :string;
	/**名称*/
	public text :string;
	/**资源*/
	public Img :string;
	/**攻击*/
	public Attack :number;
	/**谈判能力*/
	public Negotiation :number;
	/**品质*/
	public Quality :number;
	/**楼层*/
	public Floor :number[]=[];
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
	/**技能*/
	public skills :number[]=[];
	/**战力*/
	public Negotiation05 :number;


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
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Img=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Attack=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Negotiation=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Quality=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Floor.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.Hit=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Agility=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.Crit=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.crit_immune=parseInt(strs[11]);
		}
		
		if(str[12]!=null)
		{
			this.damage_enforce=parseInt(strs[12]);
		}
		
		if(str[13]!=null)
		{
			this.Defend=parseInt(strs[13]);
		}
		
		if(str[14]!=null)
		{
			this.crit_damage=parseInt(strs[14]);
		}
		
		if(str[15]!=null)
		{
			this.cirt_resistance=parseInt(strs[15]);
		}
		
		if(str[16]!=null)
		{
			
			var ss :string[] = strs[16].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.skills.push(parseInt(ss[i]));
			}
		}
		
		if(str[17]!=null)
		{
			this.Negotiation05=parseInt(strs[17]);
		}
	}


	public create():MonsterTbl
	{
		return new MonsterTbl();
	}
}