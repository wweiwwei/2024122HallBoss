import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewTalentEffectTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**知识Id*/
	public id :number;
	/**知识名字*/
	public buffname :string;
	/**知识名字*/
	public text1 :string;
	/**图标*/
	public Icon :string;
	/**格子编号*/
	public Grid :number[]=[];
	/**前置ID*/
	public Pre :number[]=[];
	/**技能*/
	public bufftype :number;
	/**技能描述*/
	public buffDes :string[]=[];
	/**技能描述*/
	public text2 :string[]=[];
	/**加成数值*/
	public buffVal :number;
	/**上限解锁*/
	public LimitRelease :number;
	/**消耗点数*/
	public SkillpointCost :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.buffname=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Icon=strs[3];
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Grid.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Pre.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.bufftype=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buffDes.push(ss[i]);
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text2.push(ss[i]);
			}
		}
		
		if(str[9]!=null)
		{
			this.buffVal=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.LimitRelease=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.SkillpointCost=parseInt(strs[11]);
		}
	}


	public create():NewTalentEffectTbl
	{
		return new NewTalentEffectTbl();
	}
}