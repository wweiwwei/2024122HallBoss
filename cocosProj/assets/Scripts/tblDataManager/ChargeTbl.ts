import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ChargeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**类型*/
	public Type :number;
	/**原价(礼包)*/
	public originPrice :number;
	/**价格*/
	public Price :number;
	/**美元*/
	public USDPrice :number;
	/**金币*/
	public Coin :number;
	/**钻石*/
	public Diamond :number;
	/**额外赠送钻石*/
	public extraDiamond :number;
	/**材料*/
	public Material :number[]=[];
	/**价格标签*/
	public PriceLabel :string;
	/**价格标签*/
	public text :string;
	/**sku(sdk需求字段+_金钱)*/
	public sku :string;
	/**商品名(sdk需求字段)*/
	public name :string;
	/**商品名(sdk需求字段)*/
	public text1 :string;
	/**货币编码（sdk需求字段）*/
	public currencyCode :string;
	/**描述（sdk需求字段，选填）*/
	public desc :string;
	/**描述（sdk需求字段，选填）*/
	public text2 :string;
	/**图片名字*/
	public PngName :string;
	/**游逸通用sku()*/
	public youYiExtendParams :string;
	/**易美iossku*/
	public marIOS :string;
	/**龙锐GPsku*/
	public LoongcheerGP :string;
	/**美团sku*/
	public meituanSku :string;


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
			this.originPrice=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Price=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.USDPrice=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Coin=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Diamond=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.extraDiamond=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Material.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.PriceLabel=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.text=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.sku=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.name=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.text1=strs[13];
		}
		
		if(str[14]!=null)
		{
			this.currencyCode=strs[14];
		}
		
		if(str[15]!=null)
		{
			this.desc=strs[15];
		}
		
		if(str[16]!=null)
		{
			this.text2=strs[16];
		}
		
		if(str[17]!=null)
		{
			this.PngName=strs[17];
		}
		
		if(str[18]!=null)
		{
			this.youYiExtendParams=strs[18];
		}
		
		if(str[19]!=null)
		{
			this.marIOS=strs[19];
		}
		
		if(str[20]!=null)
		{
			this.LoongcheerGP=strs[20];
		}
		
		if(str[21]!=null)
		{
			this.meituanSku=strs[21];
		}
	}


	public create():ChargeTbl
	{
		return new ChargeTbl();
	}
}