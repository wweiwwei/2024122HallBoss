import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewsTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**出现权重*/
	public Weight :number;
	/**描述*/
	public Description :string;
	/**影响编号*/
	public ScaleType :number[]=[];
	/**影响物品ID*/
	public TargetId :number[]=[];
	/**影响万分比1*/
	public Scale1 :number[]=[];
	/**影响万分比2*/
	public Scale2 :number[]=[];
	/**影响万分比3*/
	public Scale3 :number[]=[];
	/**影响万分比4*/
	public Scale4 :number[]=[];
	/**影响万分比5*/
	public Scale5 :number[]=[];
	/**开始时间*/
	public Start :number;
	/**持续时间*/
	public Duration :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Weight=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Description=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ScaleType.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TargetId.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Scale1.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Scale2.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Scale3.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Scale4.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Scale5.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			this.Start=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.Duration=parseInt(strs[11]);
		}
	}


	public create():NewsTbl
	{
		return new NewsTbl();
	}
}