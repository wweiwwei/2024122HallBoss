import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SeedTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**种子名字(备注)*/
	public Name :string;
	/**种子名字(备注)*/
	public text1 :string;
	/**种子品质*/
	public Quality :number;
	/**品质权重*/
	public QualityWeight :number[]=[];
	/**种子培育消耗*/
	public Consume :number[]=[];
	/**种子培育上限次数（太阳/露水）*/
	public ConsumeCout :number[]=[];
	/**阶段成长时间(毫秒）*/
	public GrowthTime :number;
	/**培育增加的幼苗品质权重*/
	public addQualityWeight :number[]=[];
	/**幼苗ID*/
	public PlantSeedlingId :number[]=[];
	/**消耗金币*/
	public CostGold :number;
	/**种子图片*/
	public Img :string;
	/**种子图片*/
	public Spine :string;
	/**描述*/
	public Description :string;
	/**描述*/
	public text2 :string;
	/**获取途径*/
	public AcquisitionPath :string;
	/**获取途径*/
	public text3 :string;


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
				this.QualityWeight.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Consume.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ConsumeCout.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.GrowthTime=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.addQualityWeight.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.PlantSeedlingId.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			this.CostGold=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.Img=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.Spine=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.Description=strs[13];
		}
		
		if(str[14]!=null)
		{
			this.text2=strs[14];
		}
		
		if(str[15]!=null)
		{
			this.AcquisitionPath=strs[15];
		}
		
		if(str[16]!=null)
		{
			this.text3=strs[16];
		}
	}


	public create():SeedTbl
	{
		return new SeedTbl();
	}
}