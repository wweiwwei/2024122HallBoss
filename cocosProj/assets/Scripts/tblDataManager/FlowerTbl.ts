import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class FlowerTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**花名字(备注)*/
	public Name :string;
	/**花名字(备注)*/
	public text1 :string;
	/**花品质*/
	public Quality :number;
	/**花资质范围*/
	public FlowerQualifications :number[]=[];
	/**售卖价格(货币|数量)*/
	public SellingPrice :number[]=[];
	/**图片*/
	public Img :string;
	/**种子图片*/
	public Spine :string;
	/**描述*/
	public Description :string;
	/**描述*/
	public text2 :string;
	/**颜色*/
	public colour :number;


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
			this.Quality=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.FlowerQualifications.push(parseInt(ss[i]));
			}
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
			this.Img=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.Spine=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.Description=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.text2=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.colour=parseInt(strs[10]);
		}
	}


	public create():FlowerTbl
	{
		return new FlowerTbl();
	}
}