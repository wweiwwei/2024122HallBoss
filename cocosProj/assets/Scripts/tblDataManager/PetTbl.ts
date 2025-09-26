import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PetTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**宠物名字(备注)*/
	public Name :string;
	/**宠物名字(备注)*/
	public text1 :string;
	/**升阶材料编号*/
	public rankUpCode :number;
	/**宠物品质*/
	public Quality :number;
	/**售卖价格(货币|数量)*/
	public SellingPrice :number[]=[];
	/**宠物技能*/
	public Skils :number[]=[];
	/**技能权重*/
	public SkilsWeight :number[]=[];
	/**生命值范围*/
	public hpRange :number[]=[];
	/**攻击力范围*/
	public atkRange :number[]=[];
	/**图片*/
	public Img :string;
	/**宠物蛋图片*/
	public Spine :string;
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
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.rankUpCode=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Quality=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SellingPrice.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Skils.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SkilsWeight.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.hpRange.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.atkRange.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			this.Img=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.Spine=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.Description=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.text2=strs[13];
		}
	}


	public create():PetTbl
	{
		return new PetTbl();
	}
}