import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public Name :string;
	/**名称*/
	public text1 :string;
	/**是否图鉴*/
	public IsShow :number;
	/**图片资源*/
	public Img :string;
	/**合成所需碎片数*/
	public Frag :number[]=[];
	/**品质*/
	public Quality :number;
	/**限定*/
	public Unique :number;
	/**抽卡出现权重*/
	public ApearWeight :number;
	/**碎片抽卡出现权重*/
	public FragWeightTip :string;
	/**技能领悟的突破次数*/
	public SkillGet :number[]=[];
	/**专属技能*/
	public SpecialSkill :number[]=[];
	/**技能池*/
	public Skills :number[]=[];
	/**描述*/
	public Descriptions :string[]=[];
	/**描述*/
	public text2 :string[]=[];
	/**价格类型*/
	public priceType :number;
	/**价格*/
	public price :number;
	/**属性偏差范围*/
	public PropertyOffset :number[]=[];
	/**基础属性*/
	public BaseProperty :number[]=[];
	/**属性增长下限*/
	public PropertyGrowMin :number[]=[];
	/**属性增长上限*/
	public PropertyGrowMax :number[]=[];
	/**头像获取途径*/
	public accessPath :string;
	/**头像获取途径*/
	public text3 :string;
	/**碎片抽卡出现权重*/
	public FragWeight :number;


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
			this.IsShow=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Img=strs[4];
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Frag.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.Quality=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Unique=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.ApearWeight=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.FragWeightTip=strs[9];
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SkillGet.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SpecialSkill.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Skills.push(parseInt(ss[i]));
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Descriptions.push(ss[i]);
			}
		}
		
		if(str[14]!=null)
		{
			
			var ss :string[] = strs[14].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text2.push(ss[i]);
			}
		}
		
		if(str[15]!=null)
		{
			this.priceType=parseInt(strs[15]);
		}
		
		if(str[16]!=null)
		{
			this.price=parseInt(strs[16]);
		}
		
		if(str[17]!=null)
		{
			
			var ss :string[] = strs[17].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.PropertyOffset.push(parseInt(ss[i]));
			}
		}
		
		if(str[18]!=null)
		{
			
			var ss :string[] = strs[18].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BaseProperty.push(parseInt(ss[i]));
			}
		}
		
		if(str[19]!=null)
		{
			
			var ss :string[] = strs[19].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.PropertyGrowMin.push(parseInt(ss[i]));
			}
		}
		
		if(str[20]!=null)
		{
			
			var ss :string[] = strs[20].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.PropertyGrowMax.push(parseInt(ss[i]));
			}
		}
		
		if(str[21]!=null)
		{
			this.accessPath=strs[21];
		}
		
		if(str[22]!=null)
		{
			this.text3=strs[22];
		}
		
		if(str[23]!=null)
		{
			this.FragWeight=parseInt(strs[23]);
		}
	}


	public create():EmployeeTbl
	{
		return new EmployeeTbl();
	}
}