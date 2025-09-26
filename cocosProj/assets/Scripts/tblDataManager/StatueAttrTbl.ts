import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueAttrTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**神像名称*/
	public Name :string;
	/**图片资源*/
	public Img :string;
	/**合成所需碎片数*/
	public Frag :number[]=[];
	/**品质*/
	public Quality :number;
	/**抽卡出现权重*/
	public ApearWeight :number;
	/**碎片抽卡出现权重*/
	public FragWeight :number;
	/**加成类型*/
	public BuffType :number[]=[];
	/**加成公式*/
	public BuffFormula :string[]=[];
	/**等级上限*/
	public LevelLimit :number;
	/**经验需求公式（金币）*/
	public ExpFormula :string;
	/**技能*/
	public Skill :number[]=[];
	/**技能解锁*/
	public SkillUnlock :number[]=[];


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
			this.Img=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Frag.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.Quality=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.ApearWeight=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.FragWeight=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BuffType.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BuffFormula.push(ss[i]);
			}
		}
		
		if(str[9]!=null)
		{
			this.LevelLimit=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.ExpFormula=strs[10];
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Skill.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SkillUnlock.push(parseInt(ss[i]));
			}
		}
	}


	public create():StatueAttrTbl
	{
		return new StatueAttrTbl();
	}
}