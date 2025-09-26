import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class CollectionBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**图鉴Id*/
	public CollectionId :number;
	/**等级*/
	public Lv :number;
	/**buff1*/
	public Buff1 :number[]=[];
	/**Buff描述1*/
	public BuffDescription1 :string;
	/**Buff描述1备注*/
	public text :string;
	/**buff2*/
	public Buff2 :number[]=[];
	/**Buff描述2*/
	public BuffDescription2 :string;
	/**buff3*/
	public Buff3 :number[]=[];
	/**Buff描述3*/
	public BuffDescription3 :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.CollectionId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Lv=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Buff1.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.BuffDescription1=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text=strs[5];
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Buff2.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.BuffDescription2=strs[7];
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Buff3.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.BuffDescription3=strs[9];
		}
	}


	public create():CollectionBuffTbl
	{
		return new CollectionBuffTbl();
	}
}