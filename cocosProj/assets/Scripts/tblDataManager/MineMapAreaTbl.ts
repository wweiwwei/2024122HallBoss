import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MineMapAreaTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**区域ID*/
	public AreaID :number;
	/**解锁层数*/
	public UnlockFloor :number[]=[];
	/**列1*/
	public Col1 :number;
	/**列2*/
	public Col2 :number;
	/**列3*/
	public Col3 :number;
	/**列4*/
	public Col4 :number;
	/**列5*/
	public Col5 :number;
	/**列6*/
	public Col6 :number;
	/**权重*/
	public Weight :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.AreaID=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UnlockFloor.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Col1=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Col2=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Col3=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Col4=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Col5=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Col6=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight.push(parseInt(ss[i]));
			}
		}
	}


	public create():MineMapAreaTbl
	{
		return new MineMapAreaTbl();
	}
}