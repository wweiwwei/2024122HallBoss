import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ManorMakeFormulaTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**类型*/
	public Type :number;
	/**万能配方权重*/
	public allPurposeWeight :number;
	/**配方编号*/
	public formulaCode :number;
	/**名字*/
	public Name :string;
	/**名字*/
	public text1 :string;
	/**品质*/
	public Quality :number;
	/**资质范围*/
	public Aptitudes :number;
	/**材料配方*/
	public MaterialArr :number[]=[];
	/**大小*/
	public area :number[]=[];
	/**售卖价格(货币|数量)*/
	public SellingPrice :number[]=[];
	/**品质系数*/
	public QualitySelling :number;
	/**技能*/
	public Skill :number[]=[];
	/**技能权重*/
	public SkillWeight :number[]=[];
	/**图片*/
	public Img :string;
	/**描述*/
	public Description :string;
	/**描述*/
	public text2 :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Type=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.allPurposeWeight=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.formulaCode=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Name=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text1=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.Quality=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Aptitudes=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MaterialArr.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.area.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SellingPrice.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			this.QualitySelling=parseInt(strs[11]);
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Skill.push(parseInt(ss[i]));
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SkillWeight.push(parseInt(ss[i]));
			}
		}
		
		if(str[14]!=null)
		{
			this.Img=strs[14];
		}
		
		if(str[15]!=null)
		{
			this.Description=strs[15];
		}
		
		if(str[16]!=null)
		{
			this.text2=strs[16];
		}
	}


	public create():ManorMakeFormulaTbl
	{
		return new ManorMakeFormulaTbl();
	}
}