//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

// Não Pode: dígito inicial = dificuldade (1 fácil, 2 médio, 3 difícil)
const NP_CATS={
objetos:{n:'Objetos',l:`1Celular:telefone,ligar,tela,aplicativo,bateria
1Guarda-chuva:chuva,abrir,molhar,cabo,proteger
1Geladeira:frio,cozinha,gelo,comida,porta
2Escova de dente:boca,pasta,limpar,banheiro,dentista
1Óculos:olhos,ver,lente,grau,rosto
2Controle remoto:televisão,canal,botão,pilha,sofá
1Travesseiro:dormir,cama,cabeça,fronha,macio
2Espelho:reflexo,vidro,imagem,banheiro,olhar
2Carregador:celular,bateria,tomada,cabo,energia
3Ventilador:vento,calor,hélice,girar,ar
2Mochila:costas,escola,bolsa,carregar,alça
3Cadeado:chave,trancar,fechar,segredo,corrente
2Liquidificador:bater,suco,cozinha,vitamina,copo
3Panela de pressão:feijão,apito,cozinhar,tampa,vapor
1Tesoura:cortar,papel,lâmina,costura,pontas
1Relógio:hora,pulso,ponteiro,tempo,minuto
2Mala:viagem,roupa,rodinha,aeroporto,arrumar
2Fone de ouvido:música,orelha,escutar,som,bluetooth
3Fita métrica:medir,centímetro,tamanho,costureira,metro`},
comida:{n:'Comida',l:`1Pizza:queijo,massa,forno,italiana,fatia
1Brigadeiro:chocolate,festa,doce,granulado,aniversário
1Feijoada:feijão,preto,porco,sábado,arroz
2Churrasco:carne,carvão,espeto,domingo,grelha
1Pão de queijo:mineiro,polvilho,café,bolinha,forno
2Açaí:roxo,tigela,granola,fruta,Pará
2Coxinha:frango,salgado,massa,festa,frita
2Sushi:japonês,peixe,arroz,alga,cru
3Pastel:feira,frito,massa,caldo de cana,recheio
1Pipoca:milho,cinema,estourar,panela,manteiga
2Hambúrguer:pão,carne,lanche,queijo,McDonald's
3Tapioca:goma,mandioca,nordeste,frigideira,recheio
3Moqueca:peixe,dendê,Bahia,capixaba,panela
2Caipirinha:limão,cachaça,açúcar,gelo,drink
3Strogonoff:carne,frango,creme de leite,batata palha,arroz
1Chocolate:cacau,doce,Páscoa,barra,ovo
1Sorvete:gelado,casquinha,sabor,bola,verão
2Lasanha:massa,queijo,camada,forno,molho
2Pipoca doce:milho,cinema,estourar,açúcar,panela
3Farofa:mandioca,churrasco,farinha,bacon,seca`},
esporte:{n:'Esporte',l:`1Futebol:bola,gol,time,campo,jogador
2Pênalti:gol,goleiro,cobrar,falta,marca
2Copa do Mundo:Fifa,seleção,futebol,taça,quatro anos
2Surfe:onda,prancha,mar,praia,surfista
3Impedimento:bandeirinha,linha,atacante,juiz,regra
2Vôlei:rede,bola,saque,cortada,praia
3Fórmula 1:carro,corrida,Senna,piloto,pista
2Academia:musculação,peso,treino,personal,suor
3Maratona:correr,42,quilômetros,prova,atleta
2Skate:rodinhas,manobra,tábua,pista,andar
3VAR:vídeo,árbitro,revisão,lance,tela
1Natação:piscina,nadar,água,touca,braçada
1Basquete:cesta,bola,quadra,alto,NBA
2Árbitro:juiz,apito,cartão,falta,jogo
2Gandula:bola,campo,lateral,buscar,gol
3Escanteio:canto,bola,bandeirinha,área,cobrar`},
tv:{n:'Filmes e TV',l:`1Novela:Globo,capítulo,personagem,TV,noite
2Netflix:série,streaming,filme,assistir,assinatura
2Super-herói:poder,capa,salvar,vilão,Marvel
2Big Brother:casa,reality,paredão,eliminação,Globo
3Oscar:prêmio,cinema,estatueta,Hollywood,ator
2Desenho animado:criança,personagem,animação,TV,Disney
3Trilha sonora:música,filme,fundo,cena,compositor
2Youtuber:vídeo,canal,inscrever,internet,influenciador
3Spoiler:contar,final,estragar,série,surpresa
3Maratonar:série,episódios,seguidos,assistir,Netflix
1Filme de terror:medo,susto,sangue,fantasma,gritar
2Dublagem:voz,ator,legenda,português,filme
2Final de novela:capítulo,casamento,vilã,Globo,último
3Figurante:ator,cena,fundo,novela,papel`},
lugares:{n:'Lugares',l:`1Praia:areia,mar,sol,onda,verão
2Shopping:loja,comprar,vitrine,praça de alimentação,cinema
2Aeroporto:avião,voo,embarque,mala,passaporte
1Hospital:médico,doente,enfermeira,cirurgia,ambulância
2Florianópolis:ilha,Santa Catarina,praia,ponte,Floripa
2Disney:Orlando,Mickey,parque,castelo,Estados Unidos
3Biblioteca:livro,ler,silêncio,emprestar,estante
2Padaria:pão,francês,café,manhã,balcão
3Rodoviária:ônibus,viagem,passagem,plataforma,mala
3Cartório:documento,assinatura,firma,reconhecer,registro
1Escola:aluno,professor,aula,estudar,recreio
1Cinema:filme,pipoca,tela,ingresso,sessão
2Elevador:subir,andar,prédio,botão,porta
2Posto de gasolina:carro,abastecer,combustível,tanque,frentista
3Sala de espera:consulta,médico,revista,cadeira,aguardar`},
profissoes:{n:'Profissões',l:`1Médico:hospital,doença,consulta,receita,paciente
1Professor:escola,aula,aluno,ensinar,prova
2Dentista:dente,boca,cárie,consultório,motorzinho
2Bombeiro:fogo,incêndio,mangueira,caminhão,resgate
2Piloto:avião,voar,cabine,aeroporto,comandante
3Advogado:justiça,tribunal,processo,juiz,lei
2Garçom:restaurante,mesa,pedido,bandeja,gorjeta
3Influenciador:Instagram,seguidores,publi,redes,internet
3Agrônomo:lavoura,campo,planta,solo,fazenda
1Policial:prender,ladrão,farda,viatura,arma
1Cabeleireiro:cabelo,cortar,salão,tesoura,barba
2Motorista:dirigir,carro,volante,ônibus,Uber
2Mecânico:carro,oficina,consertar,motor,graxa
3Sommelier:vinho,taça,uva,provar,restaurante`},
agro:{n:'Agro',l:`1Trator:fazenda,máquina,arar,campo,rodas
1Vaca:leite,boi,mu,fazenda,curral
2Soja:grão,plantio,colheita,safra,óleo
2Colheitadeira:colher,máquina,grão,lavoura,safra
2Milho:espiga,pamonha,amarelo,pipoca,plantar
3Safrinha:segunda,milho,safra,plantio,soja
2Fazendeiro:fazenda,produtor,roça,terra,gado
3Agrishow:feira,Ribeirão Preto,máquinas,agro,exposição
2Rally da Safra:expedição,lavoura,soja,milho,Agroconsult
1Galinha:ovo,pintinho,granja,penas,cocoricó
3Irrigação:água,pivô,lavoura,molhar,seca
1Cavalo:montar,galope,crina,sela,animal
2Celeiro:guardar,fazenda,feno,madeira,animais
2Drone agrícola:voar,lavoura,pulverizar,controle,hélice
3Entressafra:colheita,plantio,período,safra,intervalo`},
role:{n:'Festa e rolê',l:`1Aniversário:bolo,parabéns,vela,festa,presente
2Ressaca:bebida,dor de cabeça,dia seguinte,beber,festa
2Karaokê:cantar,microfone,música,letra,desafinado
2Balada:festa,dançar,noite,DJ,música
3Open bar:bebida,liberada,festa,pagar,drink
2Selfie:foto,celular,câmera,frontal,postar
3Vaquinha:dinheiro,juntar,todos,pagar,dividir
2Carnaval:fantasia,bloco,samba,folia,fevereiro
3Despedida de solteiro:casamento,noivo,festa,amigos,último
2Uber:carro,motorista,aplicativo,corrida,viagem
2Casamento:noiva,igreja,aliança,festa,vestido
3Amigo secreto:presente,sorteio,Natal,revelar,papel
1Churrasqueira:carne,fogo,carvão,grelha,espeto
2After:festa,depois,madrugada,continuar,balada
2Foto em grupo:todo mundo,selfie,sorrir,celular,apertar
3Saideira:última,cerveja,bar,conta,ir embora`},
marcas:{n:'Marcas e apps',l:`1Coca-Cola:refrigerante,vermelho,garrafa,gelada,Pepsi
2Havaianas:chinelo,sandália,praia,borracha,pé
2iFood:comida,entrega,aplicativo,pedido,motoboy
1WhatsApp:mensagem,celular,áudio,grupo,verde
1Instagram:foto,stories,seguidores,curtir,rede
2Google:pesquisar,internet,buscar,site,Gmail
3Nubank:roxo,banco,cartão,conta,aplicativo
2Spotify:música,playlist,ouvir,aplicativo,podcast
3Lego:peças,montar,brinquedo,bloco,encaixar
2McDonald's:lanche,Big Mac,batata,palhaço,M
3Mercado Livre:comprar,site,entrega,amarelo,vender
2TikTok:vídeo,dança,curto,aplicativo,viral
1Uno:cartas,mais quatro,cor,jogo,última
2Amazon:comprar,entrega,Alexa,internet,caixa
2Airbnb:casa,aluguel,viagem,hospedar,anfitrião
3Bluetooth:fone,conectar,sem fio,celular,parear`},
musica:{n:'Música',l:`1Samba:Carnaval,pandeiro,escola,ritmo,Rio
2Sertanejo:viola,dupla,caipira,Gusttavo Lima,modão
2Funk:baile,MC,favela,batida,dançar
2Pagode:roda,cavaquinho,samba,Thiaguinho,cerveja
3Bossa nova:Tom Jobim,violão,Ipanema,João Gilberto,suave
2Guitarra:rock,cordas,elétrica,tocar,solo
3Forró:sanfona,nordeste,São João,dançar,zabumba
1Show:palco,cantor,ingresso,plateia,música
3Playlist:músicas,lista,Spotify,ouvir,sequência
2Microfone:cantar,falar,som,voz,palco
1Violão:corda,tocar,madeira,acorde,instrumento
2Refrão:música,repetir,cantar,parte,letra
2Bateria:tocar,baqueta,tambor,banda,barulho
3Afinado:cantar,voz,nota,tom,instrumento`},
animais:{n:'Animais',l:`1Cachorro:latir,pet,au au,dono,osso
1Gato:miau,pet,bigode,felino,rato
2Girafa:pescoço,alta,manchas,savana,África
2Pinguim:gelo,frio,preto e branco,ave,Antártida
2Tubarão:mar,dentes,peixe,barbatana,perigo
3Bicho-preguiça:lento,árvore,dormir,devagar,garras
2Papagaio:falar,ave,verde,repetir,penas
3Camaleão:cor,mudar,lagarto,língua,disfarce
2Capivara:roedor,rio,grande,Curitiba,água
1Elefante:tromba,grande,África,orelha,cinza
1Galo:cantar,manhã,crista,galinha,fazenda
2Polvo:tentáculo,mar,oito,braços,tinta
2Pavão:pena,cauda,azul,abrir,bonito
3Ornitorrinco:bico,ovo,Austrália,mamífero,estranho`}
};
const NP_CARDS=[];
for(const [c,o] of Object.entries(NP_CATS)){for(const line of o.l.split('\n')){const d=+line[0];const [w,f]=line.slice(1).split(':');NP_CARDS.push({w,f:f.split(','),c,d})}}

// Quem Sou Eu: "Nome|apelido|outro"
const QS_CATS={
famosos:{n:'Famosos do Brasil',l:'Anitta;Neymar|neymar jr;Pelé;Xuxa;Silvio Santos;Ivete Sangalo|ivete;Gisele Bündchen|gisele;Ayrton Senna|senna;Roberto Carlos;Luciano Huck|huck;Ana Maria Braga;Galvão Bueno|galvao;Casimiro|casimiro miguel|cazé;Whindersson Nunes|whindersson;Marília Mendonça;Gusttavo Lima|gustavo lima;Ronaldinho Gaúcho|ronaldinho;Faustão|fausto silva;Vini Jr.|vinicius junior|vini jr|vinicius jr;Marta;Rebeca Andrade|rebeca;Ludmilla;Caetano Veloso|caetano;Gilberto Gil;Fernanda Montenegro;Wagner Moura;Zeca Pagodinho|zeca;Pabllo Vittar|pabllo'},
gringos:{n:'Famosos do mundo',l:'Taylor Swift;Messi|lionel messi;Cristiano Ronaldo|cr7;Michael Jackson;Elon Musk|musk;Beyoncé;Lady Gaga;Albert Einstein|einstein;Barack Obama|obama;Leonardo DiCaprio|dicaprio;Rihanna;Shakira;Elvis Presley|elvis;Freddie Mercury;Bob Marley;Usain Bolt;Serena Williams;Steve Jobs;Bill Gates;Madonna;Mr. Bean|mister bean;Charlie Chaplin|chaplin'},
personagens:{n:'Personagens',l:'Batman;Homem-Aranha|homem aranha|spiderman|spider-man;Shrek;Mickey Mouse|mickey;Harry Potter;Bob Esponja;Chaves;Mônica;Cebolinha;Pikachu;Super Mario|mario;Darth Vader;Elsa;Homer Simpson|homer;Scooby-Doo|scooby;Sherlock Holmes|sherlock;James Bond|007;Super-Homem|superman;Coringa|joker;Hulk;Pinóquio;Cinderela;Branca de Neve;Peter Pan;Saci|saci perere;Curupira;Papai Noel;Wolverine;Barbie;Buzz Lightyear|buzz'},
animais:{n:'Animais',l:'Girafa;Elefante;Pinguim;Canguru;Tubarão;Polvo;Capivara;Bicho-preguiça|preguica;Tamanduá;Flamingo;Coruja;Jacaré;Camelo;Zebra;Panda;Golfinho;Leão;Tartaruga;Abelha;Morcego;Ornitorrinco;Arara;Lhama;Tatu'},
objetos:{n:'Objetos',l:'Geladeira;Guarda-chuva;Escova de dente;Controle remoto;Travesseiro;Óculos;Liquidificador;Ventilador;Cadeira de praia;Celular;Violão;Martelo;Bicicleta;Relógio;Panela de pressão;Fone de ouvido;Chinelo;Mochila;Vassoura;Caneta'},
profissoes:{n:'Profissões',l:'Bombeiro;Astronauta;Médico;Professor;Palhaço;Dentista;Piloto de avião|piloto;Chef de cozinha|chef|cozinheiro;Policial;Agrônomo;Fotógrafo;Jogador de futebol|jogador;Youtuber;Salva-vidas;Árbitro de futebol|arbitro|juiz;Mágico;Detetive;Padeiro;Veterinário;Influenciador'},
comidas:{n:'Comidas',l:'Pizza;Brigadeiro;Feijoada;Coxinha;Sushi;Pão de queijo;Açaí;Hambúrguer;Pastel;Lasanha;Tapioca;Churros;Pamonha;Pipoca;Picanha;Strogonoff;Pudim;Miojo;Acarajé;Moqueca'},
tv:{n:'Novelas e TV',l:'Nazaré Tedesco|nazare;Carminha;Odete Roitman|odete;Seu Madruga|madruga;Chapolin Colorado|chapolin;Didi Mocó|didi;Professor Girafales|girafales;Dona Florinda|florinda;Kiko;Emília|emilia;Visconde de Sabugosa|visconde;Sítio do Picapau Amarelo|sitio;Big Brother Brasil|bbb|big brother;Jornal Nacional;Domingão;Chaves;Pantanal;Tieta;Os Trapalhões|trapalhoes;A Grande Família|grande familia'},
agro:{n:'Agro',l:'Trator;Colheitadeira;Soja;Milho;Café;Vaca;Boi;Cavalo;Galinha;Espantalho;Pivô de irrigação|pivo|pivo central;Silo;Agrônomo;Peão de rodeio|peao;Fazendeiro;Drone;Cana-de-açúcar|cana;Algodão;Laranja;Porco;Rally da Safra'},
marcas:{n:'Marcas',l:'Coca-Cola|coca;Nike;Havaianas;iFood;Nubank;Netflix;Google;Apple;McDonald\'s|mcdonalds|mc donalds;Natura;Guaraná Antarctica|guarana;Uber;Instagram;WhatsApp;TikTok;Spotify;Lego;Disney;Amazon;Magazine Luiza|magalu'},
road:{n:'Road to America',l:'Mickey Mouse|mickey;Castelo da Cinderela;Magic Kingdom;Epcot;Animal Kingdom;Hollywood Studios;Universal Studios|universal;Islands of Adventure;Minions;Harry Potter (Universal)|harry potter;Outlet;Walmart;Target;Disney Springs;Orlando;Miami;Montanha-russa|montanha russa;Fogos de artifício|fogos;Coxa de peru|turkey leg;Mala de viagem|mala;Passaporte;Aeroporto;Uber;Starbucks;Costco;Dólar;Fila;Lightning Lane|fast pass;Cheesecake Factory;Kennedy Space Center|nasa'}
};
for(const o of Object.values(QS_CATS))o.c=o.l.split(';');

// Eu Duvido: v = verdade? e = explicação curta
const ED_CATS={ciencia:'Ciência',animais:'Animais',brasil:'Brasil',esporte:'Esporte',comida:'Comida e plantas',mundo:'Mundo',agro:'Agro'};
const ED_FACTS=[
['animais',1,'O polvo tem três corações.','Dois bombeiam sangue para as brânquias e um para o resto do corpo.'],
['animais',1,'O sangue do polvo é azul.','A hemocianina, rica em cobre, deixa o sangue azulado.'],
['animais',1,'Os flamingos ficam cor-de-rosa por causa do que comem.','Os pigmentos de algas e crustáceos tingem as penas.'],
['animais',1,'Coalas podem dormir cerca de 20 horas por dia.','A dieta de eucalipto dá pouca energia, então eles dormem muito.'],
['animais',1,'Tubarões existem há mais tempo que as árvores.','Tubarões surgiram há uns 450 milhões de anos; árvores, há uns 385 milhões.'],
['animais',1,'A girafa tem o mesmo número de vértebras no pescoço que um ser humano.','São sete — só que bem maiores.'],
['animais',1,'Gatos têm mais ossos que seres humanos adultos.','Um gato tem cerca de 230 a 250 ossos; um adulto humano tem 206.'],
['animais',0,'O avestruz enterra a cabeça na areia quando sente medo.','Mito: ele abaixa a cabeça para virar os ovos no ninho, que fica no chão.'],
['animais',0,'O peixinho-dourado tem memória de só 3 segundos.','Estudos mostram que eles lembram de coisas por meses.'],
['animais',0,'Morcegos são cegos.','Morcegos enxergam; muitos usam também a ecolocalização.'],
['animais',0,'Touros ficam furiosos com a cor vermelha.','Eles reagem ao movimento da capa, não à cor.'],
['animais',0,'O elefante é o único mamífero que não consegue pular.','Rinocerontes e hipopótamos adultos também não pulam.'],
['ciencia',1,'Bananas são levemente radioativas.','Elas têm potássio-40, em quantidade inofensiva.'],
['ciencia',1,'Em Vênus, um dia dura mais que um ano.','Vênus gira tão devagar que uma volta nele mesmo leva mais que a volta ao redor do Sol.'],
['ciencia',1,'Um ano em Marte dura cerca de 687 dias terrestres.','Marte está mais longe do Sol e demora mais para completar a órbita.'],
['ciencia',1,'O som não se propaga no vácuo.','O som precisa de um meio, como ar ou água, para viajar.'],
['ciencia',1,'A Torre Eiffel fica alguns centímetros mais alta no verão.','O ferro dilata com o calor.'],
['ciencia',0,'Usamos só 10% do nosso cérebro.','Mito: exames mostram atividade em praticamente todo o cérebro.'],
['ciencia',0,'Um raio nunca cai duas vezes no mesmo lugar.','Prédios altos levam vários raios por ano.'],
['ciencia',0,'Cabelo e unha continuam crescendo depois da morte.','A pele se retrai e dá essa impressão.'],
['ciencia',0,'Chiclete engolido fica 7 anos no estômago.','Ele não é digerido, mas sai do corpo em poucos dias.'],
['ciencia',0,'A Grande Muralha da China dá para ver da Lua a olho nu.','Ela é comprida, mas estreita demais para ser vista de lá.'],
['ciencia',0,'O Monte Everest é a montanha mais alta medida da base ao topo.','Da base ao topo, o Mauna Kea, no Havaí, é maior; o Everest é o mais alto em relação ao nível do mar.'],
['brasil',1,'Brasília foi inaugurada em 1960.','A inauguração foi em 21 de abril de 1960.'],
['brasil',1,'O Rio de Janeiro já foi a sede da Coroa portuguesa.','A família real portuguesa governou o império a partir do Rio entre 1808 e 1821.'],
['brasil',1,'O Brasil faz fronteira com todos os países da América do Sul, menos Chile e Equador.','São dez vizinhos — ficam de fora só Chile e Equador.'],
['brasil',1,'Florianópolis tem mais de 40 praias.','A ilha tem cerca de 42 praias.'],
['brasil',1,'Treze Tílias, em Santa Catarina, é conhecida como o “Tirol brasileiro”.','A cidade foi colonizada por imigrantes austríacos.'],
['brasil',1,'O guaraná é uma planta nativa da Amazônia.','Os povos indígenas da região já usavam o guaraná muito antes do refrigerante.'],
['brasil',0,'A Amazônia produz 20% do oxigênio do planeta.','A floresta consome quase todo o oxigênio que produz; o saldo é perto de zero.'],
['brasil',0,'O Brasil faz fronteira com todos os países da América do Sul.','Chile e Equador não fazem fronteira com o Brasil.'],
['esporte',1,'O Uruguai venceu a primeira Copa do Mundo, em 1930.','O Uruguai foi sede e campeão.'],
['esporte',1,'O Brasil é a única seleção que jogou todas as Copas do Mundo.','O Brasil esteve em todas as edições masculinas.'],
['esporte',1,'Pelé fez mais de mil gols na carreira.','Ele marcou o milésimo gol em 1969, no Maracanã.'],
['esporte',0,'O Brasil ganhou a Copa do Mundo de 1990.','Em 1990 a campeã foi a Alemanha Ocidental.'],
['esporte',0,'Uma partida de futebol oficial tem dois tempos de 50 minutos.','São dois tempos de 45 minutos, mais os acréscimos.'],
['comida',1,'O tomate é, botanicamente, uma fruta.','Ele vem da flor e carrega as sementes.'],
['comida',1,'A banana é, botanicamente, uma baga.','Banana se encaixa na definição de baga.'],
['comida',1,'O amendoim não é uma noz: é uma leguminosa.','Ele é parente do feijão e da soja.'],
['comida',1,'O mel praticamente não estraga.','Já encontraram mel comestível em tumbas do antigo Egito.'],
['comida',1,'A alface é da mesma família do girassol.','As duas são da família das asteráceas.'],
['comida',0,'O morango é, botanicamente, uma baga.','As “sementes” por fora são os frutos de verdade; a parte vermelha não é uma baga.'],
['comida',0,'No caju, a castanha é o pseudofruto e a parte carnuda é o fruto.','É o contrário: a castanha é o fruto; a parte carnuda é o pseudofruto.'],
['comida',0,'Comer manga com leite faz mal.','Mito antigo, sem base científica.'],
['comida',0,'O café é a segunda mercadoria mais negociada do mundo, depois do petróleo.','Mito: várias commodities são mais negociadas que o café.'],
['comida',0,'A receita original da Coca-Cola era verde.','Ela sempre foi escura, por causa do caramelo.'],
['mundo',1,'A capital da Austrália é Camberra.','Não é Sydney nem Melbourne.'],
['mundo',1,'Nova York já se chamou Nova Amsterdã.','Era uma colônia holandesa antes de passar para os ingleses.'],
['mundo',1,'O mandarim é a língua com mais falantes nativos do mundo.','Ele tem mais falantes nativos que qualquer outra língua.'],
['mundo',1,'O Japão tem mais de 6 mil ilhas.','Uma contagem oficial de 2023 chegou a mais de 14 mil ilhas.'],
['mundo',0,'Napoleão era muito baixo para a época dele.','Ele tinha altura comum para a época; o mito vem de diferenças entre unidades de medida.'],
['mundo',0,'Os vikings usavam capacetes com chifres.','A imagem surgiu no século 19, em óperas e pinturas.'],
['mundo',0,'A capital do Canadá é Toronto.','A capital é Ottawa.'],
['agro',1,'O Brasil é o maior produtor de soja do mundo.','O Brasil passou os Estados Unidos e lidera a produção.'],
['agro',1,'O Brasil é o maior produtor e exportador de café do mundo.','O país lidera há mais de um século.'],
['agro',1,'O algodão é da mesma família do hibisco.','Os dois são malváceas.'],
['agro',1,'Já existiam cenouras roxas antes de a cenoura laranja se popularizar.','As cenouras roxas e amarelas são mais antigas.'],
['agro',0,'A soja é uma planta nativa do Brasil.','A soja veio da Ásia, da região da China.'],
['animais',1,'O coração da baleia-azul é o maior do reino animal.','Ele pode pesar centenas de quilos.'],
['animais',1,'Por baixo do pelo branco, o urso-polar tem pele preta.','A pele escura ajuda a absorver o calor do sol.'],
['animais',1,'Formigas não têm pulmões.','Elas respiram por pequenos orifícios espalhados pelo corpo.'],
['animais',1,'No cavalo-marinho, é o macho que carrega os filhotes.','A fêmea deposita os ovos numa bolsa do macho.'],
['animais',1,'Corujas não conseguem mexer os olhos dentro das órbitas.','Por isso giram tanto a cabeça.'],
['animais',0,'Camelos guardam água nas corcovas.','As corcovas guardam gordura, não água.'],
['animais',0,'Cachorros enxergam só em preto e branco.','Eles veem cores, só que menos que os humanos.'],
['ciencia',1,'Diamante e grafite são feitos do mesmo elemento.','Os dois são carbono puro, organizado de jeitos diferentes.'],
['ciencia',1,'A luz do Sol leva cerca de 8 minutos para chegar à Terra.','São uns 150 milhões de quilômetros de viagem.'],
['ciencia',1,'Um raio é mais quente que a superfície do Sol.','O canal de um raio chega a cerca de 30 mil graus.'],
['ciencia',1,'A água do mar ferve numa temperatura um pouco mais alta que a água doce.','O sal dissolvido eleva o ponto de ebulição.'],
['ciencia',0,'O sangue nas nossas veias é azul.','O sangue é sempre vermelho; as veias só parecem azuis através da pele.'],
['ciencia',0,'O vidro é um líquido que escorre bem devagar.','Mito: vidros antigos são irregulares porque eram fabricados assim.'],
['brasil',1,'O Brasil tem 26 estados e um Distrito Federal.','São 27 unidades da federação.'],
['brasil',1,'A Ponte Hercílio Luz, em Florianópolis, foi inaugurada em 1926.','É um dos cartões-postais da Ilha.'],
['brasil',0,'Brasília foi a primeira capital do Brasil.','A primeira capital foi Salvador; depois veio o Rio de Janeiro.'],
['brasil',0,'A Floresta Amazônica fica só no Brasil.','Ela se espalha por nove países da América do Sul.'],
['esporte',1,'O Brasil é pentacampeão mundial de futebol masculino.','Títulos em 1958, 1962, 1970, 1994 e 2002.'],
['esporte',1,'Ayrton Senna foi tricampeão mundial de Fórmula 1.','Campeão em 1988, 1990 e 1991.'],
['esporte',1,'A primeira Copa do Mundo no Brasil foi em 1950.','Foi a Copa do Maracanaço.'],
['esporte',0,'O vôlei de praia foi inventado no Brasil.','Ele surgiu na Califórnia, nos Estados Unidos.'],
['esporte',0,'Michael Phelps ganhou 10 ouros numa única Olimpíada.','O recorde dele numa única edição é 8 ouros, em Pequim 2008.'],
['comida',1,'O chocolate é feito da semente do cacau.','As sementes são fermentadas, secas e torradas.'],
['comida',1,'O polvilho do pão de queijo vem da mandioca.','É o amido extraído da mandioca.'],
['comida',0,'A batata-doce é um tipo de batata comum.','São de famílias diferentes de plantas.'],
['comida',0,'O brigadeiro foi inventado na Itália.','O brigadeiro é uma criação brasileira dos anos 1940.'],
['mundo',1,'A Rússia tem mais de dez fusos horários.','São 11 fusos.'],
['mundo',1,'O Vaticano é o menor país do mundo.','Tem menos de meio quilômetro quadrado.'],
['mundo',0,'A Estátua da Liberdade foi um presente da Inglaterra aos Estados Unidos.','O presente foi da França.'],
['agro',1,'O Brasil é o maior exportador de carne bovina do mundo.','O país lidera as exportações mundiais.'],
['agro',1,'O Brasil é o maior produtor de laranja do mundo.','Boa parte vira suco exportado.'],
['agro',1,'Do caldo da cana-de-açúcar sai o etanol que abastece carros.','O Brasil é pioneiro no etanol de cana.'],
['agro',1,'O estômago da vaca tem quatro compartimentos.','Rúmen, retículo, omaso e abomaso.'],
['agro',0,'O milho é uma planta nativa da Europa.','O milho foi domesticado no México.'],
['agro',0,'O café é uma planta nativa do Brasil.','O café vem da Etiópia, na África.'],
['agro',0,'O milho-pipoca é o mesmo milho da pamonha, só que seco.','A pipoca é de uma variedade própria, de casca dura.'],
['animais',0,'O número de pintas da joaninha mostra a idade dela.','As pintas dependem da espécie, não da idade.'],
['animais',0,'O maior animal terrestre é o hipopótamo.','É o elefante-africano.'],
['animais',0,'Os pinguins vivem no Polo Norte.','Quase todos vivem no Hemisfério Sul.'],
['animais',0,'Aranhas são insetos.','São aracnídeos: têm oito patas. Insetos têm seis.'],
['ciencia',0,'Faz calor no verão porque a Terra fica mais perto do Sol.','As estações vêm da inclinação do eixo da Terra.'],
['ciencia',0,'Água pura é ótima condutora de eletricidade.','Quem conduz bem são os sais dissolvidos nela.'],
['ciencia',0,'Júpiter é o planeta mais quente do Sistema Solar.','É Vênus, com mais de 450 °C na superfície.'],
['ciencia',0,'Um adulto tem mais ossos que um bebê.','O bebê nasce com mais: vários ossos se juntam até sobrarem 206.'],
['brasil',0,'O maior estado do Brasil em área é o Pará.','É o Amazonas. O Pará vem em segundo.'],
['brasil',0,'O Pico da Neblina fica em Minas Gerais.','Fica no Amazonas, perto da Venezuela.'],
['brasil',0,'O rio São Francisco nasce na Bahia.','Nasce em Minas Gerais, na Serra da Canastra.'],
['brasil',1,'Santa Catarina é o menor estado da região Sul.','É menor que o Paraná e que o Rio Grande do Sul.'],
['brasil',1,'O Acre já pertenceu à Bolívia.','Passou ao Brasil em 1903, com o Tratado de Petrópolis.'],
['esporte',0,'O basquete foi inventado na Inglaterra.','Foi criado nos Estados Unidos, em 1891.'],
['esporte',0,'Uma maratona tem 50 quilômetros.','São 42,195 quilômetros.'],
['esporte',0,'Os furinhos da bola de golfe são só enfeite.','Eles fazem a bola voar bem mais longe.'],
['esporte',0,'Um time de vôlei de quadra joga com sete pessoas.','São seis de cada lado.'],
['comida',0,'O abacaxi dá em árvore.','Ele cresce perto do chão, no meio das folhas da planta.'],
['comida',0,'Chocolate branco leva massa de cacau.','Ele leva manteiga de cacau, mas não a massa.'],
['comida',0,'Todo sushi leva peixe cru.','Sushi tem a ver com o arroz temperado. O peixe é opcional.'],
['comida',0,'A pizza havaiana foi inventada no Havaí.','Foi criada no Canadá, em 1962.'],
['mundo',0,'O Saara é o maior deserto do mundo, contando os gelados.','A Antártida é maior: lá quase não chove nem neva.'],
['mundo',0,'A Turquia fica toda na Europa.','A maior parte do país fica na Ásia.'],
['mundo',0,'O Egito é o país com mais pirâmides no mundo.','O Sudão tem mais pirâmides que o Egito.'],
['mundo',0,'O rio Nilo fica na Ásia.','Fica na África.'],
['mundo',1,'Existe uma cidade grande que fica em dois continentes.','Istambul, na Turquia, tem uma parte na Europa e outra na Ásia.'],
['agro',0,'O trator foi inventado no Brasil.','Os primeiros surgiram nos Estados Unidos, no fim do século 19.'],
['agro',0,'Galinha só bota ovo se tiver um galo por perto.','Ela bota sem galo. Só não nasce pintinho.'],
['agro',0,'Ovo de casca marrom é mais nutritivo que o de casca branca.','A cor da casca depende da raça da galinha.'],
['agro',0,'Arroz só pode ser plantado em terreno alagado.','Existe também o arroz de sequeiro, plantado em solo seco.'],
['agro',0,'A maior parte da soja vira comida direto para as pessoas.','A maior parte vira farelo, para ração animal, e óleo.'],
['agro',1,'Mato Grosso é o estado que mais produz soja no Brasil.','Ele lidera a produção nacional com folga.'],
['agro',1,'O amendoim cresce debaixo da terra.','Depois da flor, a planta empurra as vagens para dentro do solo.']
];

// Botão: times da Série A 2026
// desenho do botão: v = listras em pé, h = deitadas, d = faixa na diagonal
const BT_PAT={athletico:'v',atletico:'v',botafogo:'v',flamengo:'h',fluminense:'v',gremio:'v',vasco:'d',vitoria:'h',saopaulo:'h',bahia:'v',santos:'v'};
// cor da sigla: a do time, ou branco/preto quando não dá leitura
function btInk(a,b){const L=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]},C=(x,y)=>{x=L(x);y=L(y);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};return C(a,b)>=4?b:C(a,'#ffffff')>=C(a,'#141414')?'#ffffff':'#141414'}
const BT_TEAMS=[
['athletico','Athletico-PR','CAP','#c8102e','#141414',3],['atletico','Atlético-MG','CAM','#141414','#f2f2f2',4],
['bahia','Bahia','BAH','#1f58b5','#e30613',4],['botafogo','Botafogo','BOT','#141414','#f2f2f2',4],
['bragantino','Bragantino','RBB','#f2f2f2','#d6001c',3],['chapecoense','Chapecoense','CHA','#00843d','#f2f2f2',2],
['corinthians','Corinthians','COR','#f2f2f2','#141414',4],['coritiba','Coritiba','CFC','#00543c','#f2f2f2',3],
['cruzeiro','Cruzeiro','CRU','#1d3c8f','#f2f2f2',4],['flamengo','Flamengo','FLA','#c8102e','#141414',5],
['fluminense','Fluminense','FLU','#7a1f2b','#00613c',4],['gremio','Grêmio','GRE','#0d80bf','#141414',3],
['inter','Internacional','INT','#e2001a','#f2f2f2',4],['mirassol','Mirassol','MIR','#ffd200','#00843d',3],
['palmeiras','Palmeiras','PAL','#006437','#f2f2f2',5],['remo','Remo','REM','#0b1f4b','#f2f2f2',2],
['santos','Santos','SAN','#f2f2f2','#141414',3],['saopaulo','São Paulo','SAO','#f2f2f2','#e1261c',4],
['vasco','Vasco','VAS','#141414','#f2f2f2',3],['vitoria','Vitória','VIT','#d71920','#141414',3]
].map(([id,n,s,c1,c2,r])=>({id,n,s,c1,c2,r,p:BT_PAT[id]||'',tx:btInk(c1,c2)}));
const btTeam=id=>BT_TEAMS.find(t=>t.id===id)||BT_TEAMS[0];


/* ===================== NÚCLEO ===================== */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=()=>Math.random().toString(36).slice(2,10);
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const clean=(s,n=18)=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function mkStore(get){return{get(k,d){try{const v=get().getItem('mg.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{get().setItem('mg.'+k,JSON.stringify(v))}catch(e){}},del(k){try{get().removeItem('mg.'+k)}catch(e){}}}}
const LS=mkStore(()=>localStorage),SS=mkStore(()=>sessionStorage);
const ME={id:SS.get('pid',null),name:LS.get('name',''),f:LS.get('face',null)};
if(ME.f==null){ME.f=Math.floor(Math.random()*1e6);LS.set('face',ME.f)}
let KEY=SS.get('key',null);if(!KEY){KEY=uid()+uid();SS.set('key',KEY)}
if(!ME.id){ME.id=uid();SS.set('pid',ME.id)}
const GAMES={};const GAME_ORDER=['cidade','naopode','quem','duvido','botao'];

/* cartas que a turma ainda não viu saem primeiro */
const seenC={};const seenMap=k=>seenC[k]||(seenC[k]=LS.get('seen_'+k,{}));
const fresh=(k,ids)=>{const m=seenMap(k);return shuffle(ids).sort((a,b)=>(m[a]||0)-(m[b]||0))};
const used=(k,i)=>{const m=seenMap(k);m[i]=(m[i]||0)+1;LS.set('seen_'+k,m)};

/* ---------- som e vibração ---------- */
const Snd={ctx:null,vol:LS.get('vol',0.8),
 unlock(){try{if(!this.ctx)this.ctx=new(window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})}catch(e){}},
 tone(f,d=.12,type='sine',v=1,delay=0){const c=this.ctx;if(!c||!this.vol)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25*this.vol*v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.03)},
 beep(){this.tone(880,.09,'square',.5)},ok(){this.tone(660,.1);this.tone(990,.16,'sine',1,.09)},bad(){this.tone(170,.4,'sawtooth',.8)},
 alarm(){for(let i=0;i<4;i++)this.tone(i%2?440:620,.2,'square',.8,i*.22)},whistle(){this.tone(2300,.18,'sine',.7);this.tone(2300,.45,'sine',.7,.22)},
 gavel(){this.tone(120,.16,'square',1);this.tone(90,.2,'square',1,.24)},night(){[392,330,262,196].forEach((f,i)=>this.tone(f,.5,'sine',.8,i*.22))},morning(){[523,659,784].forEach((f,i)=>this.tone(f,.4,'triangle',.7,i*.16))},
 drum(n=9){for(let i=0;i<n;i++)this.tone(110+(i%2)*14,.07,'triangle',.7,i*.13)},tick(){this.tone(1200,.03,'square',.25)},paper(){[900,700,1100].forEach((f,i)=>this.tone(f,.04,'sawtooth',.18,i*.05))},crowd(){const c=this.ctx;if(!c||!this.vol)return;const d=1.6,b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.min(1,i/6000)*(1-i/a.length);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=900;f.Q.value=.6;g.gain.value=.35*this.vol;s.connect(f).connect(g).connect(c.destination);s.start()},
 goal(){[523,659,784,1046].forEach((f,i)=>this.tone(f,.22,'triangle',1,i*.12))},tap(){this.tone(520,.05,'triangle',.4)}};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
document.addEventListener('pointerdown',()=>Snd.unlock(),{capture:true});

/* ---------- transportes de rede ----------
   Todos falam a mesma língua: cada aparelho publica um objeto de "presença".
   Anfitrião: {r:'h', s: estado do jogo}. Jogador: {r:'c', a: últimas ações}. */
function roomT(room){let r=null,h={};
 return{kind:'room',label:'Sala ao vivo',
  async open(code,hd){h=hd;r=await room.join('mg-'+code.toLowerCase());
   r.onPeers(ch=>{const hs=[],cs=[];for(const p of ch.peers){if(p.sameTab)continue;const o=p.presence||{};if(o.r==='h')hs.push(o);else if(o.r==='c')cs.push(o)}h.peers(hs,cs)},e=>h.err&&h.err(e));
   r.onConnection(c=>h.conn&&h.conn(c))},
  set(o){if(r)r.presence(o).catch(e=>console.warn('presence',e&&e.code,e&&e.message))},
  close(){if(r)r.leave().catch(()=>{});r=null}}}
function peerT(){let peer=null,h={},conns=new Map(),last=null,hc=null,role='',code='',closed=false;const PFX='marcelogames-v1-';
 const emitC=()=>h.peers([],[...conns.values()]);
 function connect(){if(closed||!peer||peer.destroyed)return;hc=peer.connect(PFX+code,{reliable:true});
  hc.on('open',()=>{h.conn&&h.conn(true);if(last)hc.send(last)});hc.on('data',d=>{if(d&&d.r==='h')h.peers([d],[])});
  hc.on('close',()=>{h.peers([],[]);h.conn&&h.conn(false);setTimeout(connect,2000)})}
 return{kind:'peer',label:'Internet (P2P)',
  open(c,hd,rl){h=hd;role=rl;code=c;closed=false;return new Promise((res,rej)=>{let done=false;const fail=e=>{if(!done){done=true;try{peer&&peer.destroy()}catch(x){}rej(e)}};
   setTimeout(()=>fail(new Error('timeout')),9000);
   try{peer=rl==='host'?new Peer(PFX+c):new Peer()}catch(e){fail(e);return}
   peer.on('open',()=>{if(done)return;done=true;res();if(rl==='client')connect();else h.conn&&h.conn(true)});
   peer.on('error',e=>{console.warn('peer',e.type);if(!done)fail(e);else if(rl==='client'&&e.type==='peer-unavailable')setTimeout(connect,2500)});
   peer.on('connection',cn=>{cn.on('data',d=>{if(d&&d.r==='c'){conns.set(cn,d);emitC()}});cn.on('open',()=>{if(last)cn.send(last)});cn.on('close',()=>{conns.delete(cn);emitC()})});
   peer.on('disconnected',()=>{try{if(!closed)peer.reconnect()}catch(e){}})})},
  set(o){last=o;if(role==='host'){for(const cn of conns.keys())if(cn.open)try{cn.send(o)}catch(e){}}else if(hc&&hc.open)try{hc.send(o)}catch(e){}},
  close(){closed=true;try{peer&&peer.destroy()}catch(e){}conns.clear();peer=null}}}
function wsT(){let ws=null,h={},last=null,role='',code='',closed=false,ok=false,cs=new Map(),seen=0,iv=null,wait=600;
 const url=()=>(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?room='+code+'&role='+(role==='host'?'h':'c')+'&id='+encodeURIComponent(ME.id)+'&k='+KEY;
 const say=o=>{if(ws&&ws.readyState===1)try{ws.send(JSON.stringify(o))}catch(e){}};
 return{kind:'ws',label:'Sala online',
  open(c,hd,rl){h=hd;role=rl;code=c;closed=false;ok=false;cs.clear();return new Promise((res,rej)=>{let done=false;const fail=t=>{if(done)return;done=true;closed=true;clearInterval(iv);try{ws&&ws.close()}catch(e){}rej(Object.assign(new Error(t),{type:t}))};
   setTimeout(()=>fail('timeout'),9000);
   const go=()=>{if(closed)return;const w=ws=new WebSocket(url());
    w.onopen=()=>{seen=Date.now()};
    w.onmessage=e=>{if(w!==ws)return;seen=Date.now();if(e.data==='q')return;let m;try{m=JSON.parse(e.data)}catch(x){return}
     if(m.e){if(m.e==='taken')fail('unavailable-id');return}
     if(m.ok){ok=true;wait=600;cs.clear();if(!done){done=true;res()}h.conn&&h.conn(true);if(last)say({p:last});return}
     if('h'in m)h.peers(m.h?[m.h]:[],[]);
     if(m.c){cs.set(m.id,m.c);h.peers([],[...cs.values()])}
     if(m.x){cs.delete(m.x);h.peers([],[...cs.values()])}};
    w.onclose=()=>{if(w!==ws||closed)return;if(ok){ok=false;h.conn&&h.conn(false)}setTimeout(go,wait);wait=Math.min(wait*1.7,5000)}};
   go();clearInterval(iv);iv=setInterval(()=>{if(closed)return;if(ws&&ws.readyState===1){if(Date.now()-seen>25000){try{ws.close()}catch(e){}const f=ws.onclose;ws.onclose=null;f&&f()}else ws.send('p')}},8000)})},
  set(o){last=o;say({p:o})},
  close(){closed=true;clearInterval(iv);say({bye:1});try{ws&&ws.close()}catch(e){}ws=null;cs.clear()}}}
function bcT(){let ch=null,h={},me=null,map=new Map(),iv=null;
 const emit=()=>{const now=Date.now();for(const[k,v]of map)if(now-v.at>5000)map.delete(k);const hs=[],cs=[];for(const v of map.values())(v.o.r==='h'?hs:cs).push(v.o);h.peers(hs,cs)};
 return{kind:'bc',label:'Modo teste (só este aparelho)',
  async open(code,hd){h=hd;ch=new BroadcastChannel('mg-'+code);ch.onmessage=e=>{const o=e.data;if(o&&o.id){map.set(o.r+o.id,{o,at:Date.now()});emit()}};iv=setInterval(()=>{if(me)ch.postMessage(me);emit()},1200);h.conn&&h.conn(true)},
  set(o){me=o;try{ch&&ch.postMessage(o)}catch(e){}},
  close(){clearInterval(iv);try{ch&&ch.close()}catch(e){}ch=null;me=null;map.clear()}}}
function loadScript(src){return new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=()=>r(true);s.onerror=()=>r(false);document.head.appendChild(s);setTimeout(()=>r(!!window.Peer),7000)})}
async function makeTransport(){const q=new URLSearchParams(location.search).get('net');
 if(q==='bc')return bcT();
 if(document.querySelector('meta[name=mg-server]')&&q!=='peer')return wsT();
 if(window.claude&&claude.use&&q!=='peer'){try{const room=await claude.use('room');if(room)return roomT(room)}catch(e){console.warn(e)}}
 if(window.RTCPeerConnection&&(window.Peer||await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'))&&window.Peer)return peerT();
 return bcT()}
const enc=new TextEncoder();

/* ---------- sala online ---------- */
const Net={T:null,role:'',code:'',G:null,skew:0,acts:[],seq:0,last:{},ht:0,conn:false,lostAt:0,hostLost:false,iv:null,busy:false,
 now(){return Date.now()+this.skew},
 code4(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<4;i++)s+=A[rnd(A.length)];return s},
 async open(role){this.T=this.T||await makeTransport();const hd=role==='host'?{peers:(h,c)=>this.hostPeers(c),conn:c=>{this.conn=c;App.render()}}:{peers:h=>this.clientPeers(h),conn:c=>{this.conn=c;App.render()}};
  for(let tries=0;tries<3;tries++){try{await this.T.open(this.code,hd,role);return true}catch(e){console.warn('open',e);
   if(this.T.kind==='peer'&&e&&e.type==='unavailable-id'&&role==='host'){this.code=this.code4();if(this.G)this.G.code=this.code;continue}
   if(this.T.kind==='ws'){toast('Sem conexão com a sala. Confira a internet e tente de novo.');this.leave();return false}
   if(this.T.kind!=='bc'){this.T=bcT();toast('Sem conexão pela internet. Usando o modo teste, que só funciona entre abas deste aparelho.');continue}throw e}}},
 async host(gid,resume){if(this.busy)return;this.busy=true;try{this.leave(true);this.role='host';this.ht=Date.now();this.code=resume?resume.code:this.code4();
  this.G=resume||{v:0,t:0,code:this.code,host:ME.id,ph:'lobby',game:gid,cfg:GAMES[gid].cfg0(),players:[{id:ME.id,n:ME.name||'Anfitrião',f:ME.f,on:1}],g:null};
  this.last={};S.scr='lobby';App.render();if(await this.open('host')===false)return;this.G.code=this.code;this.publish();SS.set('in',{c:this.code,r:'h'});
  this.iv=setInterval(()=>this.hostTick(),400)}finally{this.busy=false}},
 async join(code){if(this.busy)return;this.busy=true;try{this.leave(true);this.role='client';this.code=code.toUpperCase();this.G=null;this.lostAt=Date.now();this.hostLost=false;
  S.scr='lobby';App.render();if(await this.open('client')===false)return;this.push();SS.set('in',{c:this.code,r:'c'});
  this.iv=setInterval(()=>{const l=!!(this.lostAt&&Date.now()-this.lostAt>6000);if(l!==this.hostLost){this.hostLost=l;App.render()}this.push()},3000)}finally{this.busy=false}},
 leave(silent){clearInterval(this.iv);this.iv=null;if(this.T)try{this.T.close()}catch(e){}this.T=null;if(this.role==='host'&&!silent)SS.del('hostG');if(!silent){SS.del('in');S.joinCode=''}this.role='';this.G=null;this.acts=[];this.skew=0;this.hostLost=false;if(!silent){S.scr='home';App.render()}},
 push(){if(this.T&&this.role==='client')this.T.set({r:'c',id:ME.id,n:ME.name||'Jogador',f:ME.f,code:this.code,a:this.acts})},
 send(a){if(this.role==='host'){this.handle(ME.id,a);this.publish();return}
  this.seq=Math.max(this.seq+1,Date.now());this.acts.push({q:this.seq,x:a});if(this.acts.length>8)this.acts.shift();this.push()},
 publish(){const G=this.G;if(!G||!this.T)return;G.v++;G.t=Date.now();let o={r:'h',id:ME.id,n:ME.name,code:this.code,ht:this.ht,s:JSON.parse(JSON.stringify(G))};
  const size=enc.encode(JSON.stringify(o)).length;if(size>4000)console.warn('estado grande',size);
  this.T.set(o);SS.set('hostG',G);App.onState()},
 uniq(n,id){const t=x=>this.G.players.some(p=>p.id!==id&&p.n.toLowerCase()===x.toLowerCase());if(!t(n))return n;for(let i=2;i<40;i++){const m=n.slice(0,15)+' '+i;if(!t(m))return m}return n},
 hostPeers(cs){const G=this.G;if(!G)return;let ch=false;const seen=new Set();
  for(const c of cs){if(!c||!c.id||c.code!==this.code||(G.kick||[]).includes(c.id))continue;seen.add(c.id);let p=G.players.find(x=>x.id===c.id);
   if(!p){if(G.players.length>=30)continue;p={id:String(c.id).slice(0,24),n:this.uniq(clean(c.n)||'Jogador',c.id),rn:clean(c.n),f:c.f|0,on:1};if(G.ph!=='lobby')p.spec=1;G.players.push(p);ch=true}
   if((c.f|0)!==p.f){p.f=c.f|0;ch=true}
   if(!p.on){p.on=1;ch=true}const n=clean(c.n);if(n&&n!==p.rn){p.rn=n;p.n=this.uniq(n,c.id);ch=true}
   for(const a of(Array.isArray(c.a)?c.a:[]))if(a&&a.q>(this.last[c.id]||0)){this.last[c.id]=a.q;try{this.handle(c.id,a.x)}catch(e){console.error(e)}ch=true}}
  for(const p of G.players)if(p.id!==ME.id&&p.on&&!seen.has(p.id)){p.on=0;ch=true}
  if(G.ph==='lobby'){const n=G.players.length;G.players=G.players.filter(p=>p.on||p.id===ME.id);if(n!==G.players.length)ch=true}
  if(ch)this.publish()},
 kicked(G){if((G.kick||[]).includes(ME.id)){this.leave();toast('O anfitrião tirou você da sala.');return true}return false},
 clientPeers(hs){const hp=hs.filter(p=>p.code===this.code&&p.s).sort((a,b)=>a.ht-b.ht)[0];
  if(!hp){if(!this.lostAt)this.lostAt=Date.now();return}this.lostAt=0;if(this.hostLost){this.hostLost=false}if(this.kicked(hp.s))return;
  const G=hp.s;if(this.G&&G.v===this.G.v&&G.t===this.G.t)return;this.skew=G.t-Date.now();this.G=G;App.onState()},
 handle(pid,a){const G=this.G;if(!a||typeof a!=='object')return;const H=pid===G.host;
  switch(a.k){
   case 'L.game':if(H&&G.ph==='lobby'&&GAMES[a.v]&&G.game!==a.v){G.game=a.v;G.cfg=GAMES[a.v].cfg0()}break;
   case 'L.cfg':if(H&&G.ph==='lobby'&&typeof a.f==='string')G.cfg[a.f]=a.v;break;
   case 'L.start':if(H&&G.ph==='lobby'&&GAMES[G.game].canStart(G)===true){G.gn=(G.gn||0)+1;for(const p of G.players)delete p.spec;G.g=GAMES[G.game].init(G);G.ph='game'}break;
   case 'L.lobby':if(H){G.ph='lobby';G.g=null;G.players=G.players.filter(p=>p.on||p.id===ME.id);for(const p of G.players)delete p.spec}break;
   case 'L.kick':if(H&&a.id!==ME.id&&G.ph==='lobby'){G.players=G.players.filter(p=>p.id!==a.id);(G.kick=G.kick||[]).push(a.id)}break;
   default:if(G.ph==='game'&&G.g)GAMES[G.game].act(G.g,pid,a,G)}},
 hostTick(){const G=this.G;if(!G||G.ph!=='game'||!G.g)return;const gm=GAMES[G.game];if(gm.tick&&gm.tick(G.g,Date.now(),G))this.publish()}};
const pname=(G,id)=>{const p=G&&G.players.find(x=>x.id===id);return p?p.n:'?'};

/* ---------- interface ---------- */
const S={scr:'home',open:null,gid:null,joinCode:'',L:null,show:{},toast:''};
const ACT={};
let toastT=0;function toast(m){S.toast=m;App.render();clearTimeout(toastT);toastT=setTimeout(()=>{S.toast='';App.render()},4200)}

function seg(f,opts,cur,on=true){return `<div class="seg" role="group">${opts.map(([v,l])=>`<button type="button" class="${JSON.stringify(v)===JSON.stringify(cur)?'on':''}" ${on?`data-a="cfg" data-f="${f}" data-v='${esc(JSON.stringify(v))}'`:'disabled'}>${esc(l)}</button>`).join('')}</div>`}
function chips(f,opts,cur,on=true){cur=cur||[];return `<div class="chips">${opts.map(([v,l])=>`<button type="button" class="chip ${cur.includes(v)?'on':''}" ${on?`data-a="cfga" data-f="${f}" data-v="${esc(v)}"`:'disabled'}>${CATI[v]?catIcon(v):''}${esc(l)}</button>`).join('')}</div>`}
const row=(l,c)=>`<div class="opt"><span class="ol">${l}</span>${c}</div>`;
function curCfg(){return S.scr==='lobby'?(Net.G&&Net.G.cfg):(S.L&&S.L.cfg)}
function setCfg(f,v){if(S.scr==='lobby'){if(Net.role==='host')Net.send({k:'L.cfg',f,v})}else if(S.L){S.L.cfg[f]=v;App.render()}}
ACT.cfg=(v,el)=>setCfg(el.dataset.f,JSON.parse(v));
ACT.cfga=(v,el)=>{const c=curCfg();if(!c)return;const f=el.dataset.f;let a=(c[f]||[]).slice();a=a.includes(v)?a.filter(x=>x!==v):a.concat([v]);if(!a.length&&(S.scr==='lobby'?Net.G.game:S.gid)==='quem')return toast('Escolha pelo menos uma categoria.');setCfg(f,a)};

const timer=(end,{beep=1,big=0,cls=''}={})=>`<span class="tm ${big?'big':''} ${cls}" data-end="${end}" data-beep="${beep}">${fmt(end-nowAny())}</span>`;
const ring=(end,tot,cls='')=>`<div class="ring ${cls}" data-end="${end}" data-tot="${tot}" style="--p:${Math.max(0,Math.min(1,(end-nowAny())/tot))}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="p" cx="50" cy="50" r="44" pathLength="1"/></svg>${timer(end)}</div>`;
const nowAny=()=>S.scr==='local'?Date.now():Net.now();
// relógio único: atualiza cronômetros, bipa nos 10 s finais, chama tick local
const beeped={};
setInterval(()=>{const now=nowAny();
 for(const el of document.querySelectorAll('.tm[data-end]')){const end=+el.dataset.end;if(!end)continue;const rem=end-now;el.textContent=fmt(rem);const s=Math.ceil(rem/1000);el.classList.toggle('hot',s<=10&&s>0);
  if(el.dataset.beep==='1'){const k=end+'';if(s<=10&&s>0&&beeped[k]!==s){beeped[k]=s;Snd.beep();if(s<=3)vib(60)}else if(s<=0&&beeped[k]!==0&&rem>-2500){beeped[k]=0;Snd.alarm();vib([200,80,200])}}}
 for(const el of document.querySelectorAll('.ring[data-end]')){const r=Math.max(0,Math.min(1,(+el.dataset.end-now)/+el.dataset.tot));el.style.setProperty('--p',r);el.classList.toggle('hot',+el.dataset.end-now<=10000)}
 if(S.scr==='local'&&S.gid&&GAMES[S.gid].ltick)GAMES[S.gid].ltick(now)},200);

const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="52" height="36" rx="18" fill="var(--acc)"/><circle cx="22" cy="32" r="7" fill="var(--bg)"/><rect x="19" y="24" width="6" height="16" rx="2" fill="var(--acc)"/><rect x="14" y="29" width="16" height="6" rx="2" fill="var(--acc)"/><circle cx="42" cy="28" r="3.5" fill="var(--bg)"/><circle cx="48" cy="35" r="3.5" fill="var(--bg)"/></svg>`;

/* Atualiza a tela sem recriar o que não mudou: mantém teclado aberto, foco, listas abertas e animações. */
const mkey=n=>n.dataset?(n.dataset.k||n.id||''):'';
function morph(a,b){const bs=[...b.childNodes];let x=a.firstChild;
 for(const y of bs){if(!x){a.appendChild(y);continue}
  if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||mkey(x)!==mkey(y)){const nx=x.nextSibling;a.replaceChild(y,x);x=nx;continue}
  if(x.nodeType===3){if(x.data!==y.data)x.data=y.data}
  else if(x.nodeType===1&&!x.hasAttribute('data-keep')){
   for(const at of[...x.attributes])if(!y.hasAttribute(at.name)&&!(x.nodeName==='DETAILS'&&at.name==='open'))x.removeAttribute(at.name);
   for(const at of y.attributes)if(x.getAttribute(at.name)!==at.value&&!(x.nodeName==='DETAILS'&&at.name==='open'))x.setAttribute(at.name,at.value);
   if(x.nodeName==='INPUT'){if(x!==document.activeElement||y.value==='')if(x.value!==y.value)x.value=y.value}
   else if(x.nodeName==='TEXTAREA'){if(x!==document.activeElement&&x.value!==y.value)x.value=y.value}
   else if(x.nodeName==='SELECT'){morph(x,y);const o=y.querySelector('option[selected]');x.value=o?o.value:y.value}
   else morph(x,y)}
  x=x.nextSibling}
 while(x){const nx=x.nextSibling;a.removeChild(x);x=nx}}

const App={
 view(){
  if(S.scr==='home')return homeView();
  if(S.scr==='local')return localShell();
  if(S.scr==='lobby')return onlineShell();
  return homeView()},
 render(force){const app=$('#app');if(!app)return;
  const g=S.scr==='local'?S.gid:(S.scr==='lobby'&&Net.G&&Net.G.ph==='game'?Net.G.game:'');document.body.dataset.g=g||'';
  const gm=g&&GAMES[g];const tw=$('#toast');if(tw){tw.textContent=S.toast;tw.className=S.toast?'toast':'toast off'}
  if(!force&&!S.help&&gm&&gm.live&&gm.live()){return}
  {const nm=(Net.G?Net.G.gn:0)+S.scr;if(this.newMatch!==nm){this.newMatch=nm;S.show={}}}
  let html;try{html=this.view()}catch(e){console.error(e);html=`<main class="band"><h2>Ops, algo deu errado</h2><p class="muted">${esc(e.message)}</p><button class="btn" data-a="home">Voltar ao início</button></main>`}
  const NG=Net.G,L=S.L;
  const key=S.scr+'|'+(S.scr==='lobby'?(NG?NG.ph+(NG.gn||0)+(NG.g?NG.g.ph+(NG.ph==='game'&&GAMES[NG.game].key?GAMES[NG.game].key(NG.g):''):''):'-'):'')+(S.scr==='local'&&L?S.gid+L.ph+(L.g?L.g.ph:'')+(L.peek??'')+(L.st??'')+(L.i??''):'');
  const t=document.createElement('template');t.innerHTML=html+helpSheet();const mk=t.content.querySelector('main');if(mk)mk.dataset.k=key;
  const swap=key!==this.lastKey;if(swap&&mk&&this.lastKey!==undefined)mk.classList.add('enter');
  morph(app,t.content);
  if(swap){const first=this.lastKey===undefined;this.lastKey=key;if(!first)window.scrollTo(0,0);if(app.querySelector('[data-win]'))setTimeout(confetti,250)}
  if(S.scr==='local'&&L&&L.ph!=='setup')LS.set('keep',{at:Date.now(),gid:S.gid,L});
  if(gm&&gm.after)gm.after()},
 onState(){const G=Net.G;if(G&&G.ph==='game'&&GAMES[G.game].onState)GAMES[G.game].onState(G);this.render()}};

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=ACT[el.dataset.a];if(f){e.preventDefault();try{f(el.dataset.v,el,e)}catch(err){console.error(err);toast('Erro: '+err.message)}}});
document.addEventListener('input',e=>{const el=e.target;const k=el.dataset&&el.dataset.inp;if(!k)return;
 if(k==='name'){ME.name=clean(el.value);LS.set('name',ME.name);if(Net.role==='client')Net.push()}
 else if(k==='join'){S.joinCode=el.value.toUpperCase().replace(/[^A-Za-z]/g,'').slice(0,4);el.value=S.joinCode}
 else S.show['inp_'+k]=el.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset){const k=e.target.dataset.inp;if(k==='join')ACT.join();const sb=e.target.dataset.enter;if(sb&&ACT[sb])ACT[sb](e.target.value,e.target)}});


/* ===================== INTERFACE: ícones, rostos, telas ===================== */
const ICP={back:'<path d="M15 18l-6-6 6-6"/>',users:'<circle cx="9" cy="8" r="4"/><path d="M2 20c0-3.3 3-6 7-6s7 2.7 7 6M16 4.2a4 4 0 0 1 0 7.6M22 20c0-2.5-1.6-4.6-4-5.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',crown:'<path d="M3 19h18M4 8l4.5 4L12 5l3.5 7L20 8l-2 9H6z"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',snd:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
 mute:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
 play:'<path d="M7 4.5l12 7.5-12 7.5z"/>',phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',wifi:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M9 16a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor"/>',
 voice:'<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
 shuf:'<path d="M16 4h4v4M4 20L20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/>',trophy:'<path d="M8 21h8M12 16.5V21M7 4h10v5a5 5 0 0 1-10 0zM17 6h3v1.5a3 3 0 0 1-3 3M7 6H4v1.5a3 3 0 0 0 3 3"/>',
 eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 door:'<path d="M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l4-4-4-4M14 12H4"/>',star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
 share:'<path d="M12 15V3M7.5 7L12 2.5 16.5 7M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4"/>',
 talk:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',ballot:'<path d="M4 12h16v8H4zM8 12V4h8v8M9.5 16h5"/>',bars:'<path d="M4 4h16M4 20h16M7 4v16M12 4v16M17 4v16"/>',plus:'<path d="M12 5v14M5 12h14"/>',ban:'<circle cx="12" cy="12" r="9"/><path d="M5.8 5.8l12.4 12.4"/>',
 skip:'<path d="M5 5l8 7-8 7zM18 5v14"/>',hand:'<path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11m0-6a1.5 1.5 0 0 1 3 0v6m0-4.500a1.500 1.500 0 0 1 3 0V12m0-2.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6h-1c-3 0-4.500-1.500-6-4.500L4.500 13a1.500 1.500 0 0 1 2.500-1"/>',
 tilt:'<rect x="4" y="8" width="16" height="9" rx="2"/><path d="M8 4.500a9 9 0 0 1 8 0M16 4.500l.3-2.300M16 4.500l-2.200.6"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M12 8l3.800 2.800-1.400 4.400H9.600L8.200 10.800z"/>',flag:'<path d="M6 21V4M6 4h11l-2.500 4L17 12H6"/>',up:'<path d="M7 11v9H4v-9zM7 11l4-8c1.500 0 2.500 1 2.500 2.500V9H19a2 2 0 0 1 2 2.300l-1.200 7A2 2 0 0 1 17.800 20H7"/>',brow:'<circle cx="12" cy="13" r="8"/><path d="M8.500 13h.01M15.500 13h.01M9 17h6M7 9.500l3 .5M14 8l3.500-1.500"/>'};
const IC=(n,cls='')=>`<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[n]||''}</svg>`;

/* ---- rostos desenhados: cada pessoa tem o seu ---- */
function seedOf(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0}
const FC={bg:['#ffb547','#ff7a59','#f2c14e','#7bd389','#5cc8c2','#6ea8fe','#a58bff','#f78fd1','#e4e0d2','#c9e265'],skin:['#ffdcb8','#f6c79b','#e3a673','#c68553','#96603a','#6b4227'],hair:['#231a17','#4a2b1a','#7b4a24','#c4872f','#ecc15a','#a33b20','#8d8d94','#5a3fb0'],top:['#c8102e','#1f58b5','#0f7a4a','#2b2b33','#ffffff','#f28c28','#7a1f5c']};
const faceCache=new Map();
function faceSvg(seed){seed=seed>>>0;if(faceCache.has(seed))return faceCache.get(seed);let r=seedOf('f'+seed);const pick=n=>{r=Math.imul(r^(r>>>15),2246822519)>>>0;r^=r>>>13;return(r>>>0)%n};
 const bg=FC.bg[pick(10)],sk=FC.skin[pick(6)],hc=FC.hair[pick(8)],tp=FC.top[pick(7)],h=pick(9),e=pick(5),m=pick(6),a=pick(10),dk='#241a18';
 const back=[``,`<path d="M15 34c-3-22 8-26 17-26s20 4 17 26l1 14H14z" fill="${hc}"/>`,``,`<circle cx="32" cy="27" r="22" fill="${hc}"/>`,``,`<path d="M16 32c-2-20 8-23 16-23s18 3 16 23v6H16z" fill="${hc}"/>`,``,`<circle cx="14" cy="22" r="7" fill="${hc}"/><circle cx="50" cy="22" r="7" fill="${hc}"/>`,``][h];
 const front=[`<path d="M18 27c0-12 6-16 14-16s14 4 14 16c-4-6-8-8-14-8s-10 2-14 8z" fill="${hc}"/>`,`<path d="M18 28c1-12 7-15 14-15s13 3 14 15c-6-2-9-5-11-9-3 5-9 8-17 9z" fill="${hc}"/>`,`<path d="M17 25c1-6 3-9 6-10l1-6 5 4 4-6 4 6 5-3 0 6c3 2 4 5 5 9-4-3-9-5-15-5s-11 2-15 5z" fill="${hc}"/>`,`<path d="M18 27c2-9 7-13 14-13s12 4 14 13c-3-4-7-5-14-5s-11 1-14 5z" fill="${hc}"/>`,`<path d="M20 20c3-6 7-8 12-8s9 2 12 8c-3-2-7-3-12-3s-9 1-12 3z" fill="${hc}" opacity=".55"/>`,`<path d="M18 29V22c2-8 8-10 14-10s12 2 14 10v7c-1-3-2-5-3-6H21c-1 1-2 3-3 6z" fill="${hc}"/>`,``,`<path d="M18 27c1-11 7-15 14-15s13 4 14 15c-4-3-9-6-14-9-5 3-10 6-14 9z" fill="${hc}"/>`,`<path d="M18 26c0-11 6-16 16-16 7 0 13 3 13 8 0 3-2 5-5 5-8 0-17-3-24 3z" fill="${hc}"/>`][h];
 const eyes=[`<circle cx="26" cy="32" r="2.300" fill="${dk}"/><circle cx="38" cy="32" r="2.300" fill="${dk}"/>`,`<path d="M23 33q3-4 6 0M35 33q3-4 6 0" stroke="${dk}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,`<circle cx="26" cy="32" r="4" fill="#fff"/><circle cx="38" cy="32" r="4" fill="#fff"/><circle cx="27" cy="32" r="2" fill="${dk}"/><circle cx="39" cy="32" r="2" fill="${dk}"/>`,`<circle cx="26" cy="32" r="2.300" fill="${dk}"/><path d="M35 32h6" stroke="${dk}" stroke-width="2.200" stroke-linecap="round"/>`,`<path d="M23 30h6M35 30h6" stroke="${dk}" stroke-width="2" stroke-linecap="round"/><circle cx="26" cy="32.500" r="2.200" fill="${dk}"/><circle cx="38" cy="32.500" r="2.200" fill="${dk}"/>`][e];
 const mouth=[`<path d="M26 40q6 5 12 0" stroke="${dk}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,`<path d="M25 39h14c0 6-3 8-7 8s-7-2-7-8z" fill="#7a1620"/><path d="M26.500 39h11v2.500h-11z" fill="#fff"/>`,`<path d="M27 41q6 2 10-2" stroke="${dk}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,`<ellipse cx="32" cy="42" rx="3" ry="3.600" fill="#7a1620"/>`,`<path d="M25 39h14c0 5-3 7-7 7s-7-2-7-7z" fill="#7a1620"/><path d="M29 43h6v4a3 3 0 0 1-6 0z" fill="#ff7a8a"/>`,`<path d="M27 42h10" stroke="${dk}" stroke-width="2.200" stroke-linecap="round"/>`][m];
 const acc=[`<g fill="none" stroke="${dk}" stroke-width="2"><circle cx="26" cy="32" r="5.500"/><circle cx="38" cy="32" r="5.500"/><path d="M31.500 32h1"/></g>`,`<path d="M20 29h11l-1 6c-1 3-8 3-9 0zM33 29h11l-1 6c-1 3-8 3-9 0z" fill="${dk}"/><path d="M19 29h26" stroke="${dk}" stroke-width="2"/>`,`<path d="M17 22c0-9 7-13 15-13s15 4 15 13z" fill="${tp}"/><path d="M15 23h26c6 0 9 1 11 3H15z" fill="${tp}"/><path d="M15 23h32" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`,`<path d="M22 14L33-2l9 16z" fill="#ff5a5f"/><path d="M26 9l10-1M24 13l17-1" stroke="#ffe066" stroke-width="2"/><circle cx="33" cy="1" r="3" fill="#ffe066"/>`,`<path d="M20 38c1 10 6 13 12 13s11-3 12-13c-3 3-6 1-12 1s-9 2-12-1z" fill="${hc}"/><path d="M28 43q4 2 8 0" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"/>`,`<path d="M16 32v-4a16 16 0 0 1 32 0v4" stroke="${dk}" stroke-width="3" fill="none"/><rect x="13" y="28" width="6" height="11" rx="3" fill="${tp}"/><rect x="45" y="28" width="6" height="11" rx="3" fill="${tp}"/>`,`<path d="M25 38c2-3 5-2 7 0 2-2 5-3 7 0 2 1 4 0 5-1-1 5-9 5-12 2-3 3-11 3-12-2 1 1 3 2 5 1z" fill="${hc}"/>`,``,``,``][a];
 const v=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${bg}"/><path d="M10 66c0-13 9-17 22-17s22 4 22 17z" fill="${tp}"/>${back}<rect x="27" y="44" width="10" height="9" rx="4" fill="${sk}"/><circle cx="17.500" cy="33" r="3.500" fill="${sk}"/><circle cx="46.500" cy="33" r="3.500" fill="${sk}"/><ellipse cx="32" cy="32" rx="14" ry="16.500" fill="${sk}"/><ellipse cx="23" cy="38" rx="2.600" ry="1.700" fill="#ff5a4a" opacity=".28"/><ellipse cx="41" cy="38" rx="2.600" ry="1.700" fill="#ff5a4a" opacity=".28"/>${eyes}${m===5&&a===4?'':mouth}${front}${acc}</svg>`;
 if(faceCache.size>400)faceCache.clear();faceCache.set(seed,v);return v}
const faceOf=(id,n)=>{if(id==="me")return ME.f;const p=Net.G&&S.scr==='lobby'&&Net.G.players.find(x=>x.id===id);return p&&p.f!=null?p.f:seedOf(n||id)};
const av=(id,n,sz='')=>`<span class="av ${sz}" aria-hidden="true">${faceSvg(faceOf(id,n))}</span>`;

/* ---- emblemas de categoria ---- */
const CATI={
objetos:'<path d="M20 34c0-9 5-16 12-16s12 7 12 16c0 5-4 7-5 12H25c-1-5-5-7-5-12z" fill="#ffe066"/><path d="M26 49h12M27 53h10" stroke="#8a8f99" stroke-width="4" stroke-linecap="round"/><path d="M28 33l4 5 4-5" stroke="#b7791f" stroke-width="2" fill="none"/>',
comida:'<path d="M32 10L54 50c-12 6-32 6-44 0z" fill="#ffc14d"/><path d="M10 50c12 6 32 6 44 0l-2-5c-10 5-30 5-40 0z" fill="#c4762b"/><circle cx="32" cy="28" r="4" fill="#d7263d"/><circle cx="25" cy="39" r="4" fill="#d7263d"/><circle cx="39" cy="40" r="4" fill="#d7263d"/>',
esporte:'<circle cx="32" cy="32" r="21" fill="#fbfbf6"/><path d="M32 22l9 7-3.500 10h-11L23 29z" fill="#22262e"/><path d="M32 11v11M52 27l-11 2M44 50l-6.500-11M20 50l6.500-11M12 27l11 2" stroke="#22262e" stroke-width="3"/>',
tv:'<rect x="9" y="18" width="46" height="32" rx="6" fill="#4d5b7c"/><rect x="14" y="23" width="28" height="22" rx="3" fill="#8fe3ff"/><circle cx="49" cy="28" r="2.500" fill="#ffe066"/><circle cx="49" cy="36" r="2.500" fill="#ff7a59"/><path d="M24 9l8 9 8-9" stroke="#4d5b7c" stroke-width="3" fill="none"/>',
lugares:'<path d="M32 56S50 40 50 26a18 18 0 1 0-36 0c0 14 18 30 18 30z" fill="#e5484d"/><circle cx="32" cy="26" r="7.500" fill="#fff"/>',
profissoes:'<rect x="9" y="22" width="46" height="30" rx="5" fill="#a5692f"/><path d="M24 22v-6h16v6" stroke="#6b3f17" stroke-width="4" fill="none"/><path d="M9 35h46" stroke="#6b3f17" stroke-width="3"/><rect x="28" y="31" width="8" height="8" rx="2" fill="#ffe066"/>',
agro:'<circle cx="22" cy="44" r="12" fill="#22262e"/><circle cx="22" cy="44" r="5" fill="#ffe066"/><circle cx="48" cy="48" r="7" fill="#22262e"/><circle cx="48" cy="48" r="3" fill="#ffe066"/><path d="M14 32V16h16l4 14h18v12H40a8 8 0 0 0-6-6H20z" fill="#2f9e54"/><path d="M18 20h9l3 10H18z" fill="#bfe9ff"/><path d="M45 30V20" stroke="#22262e" stroke-width="3"/>',
role:'<path d="M14 12h36L32 34z" fill="#ff7ab8"/><path d="M32 34v16M22 52h20" stroke="#f3f0ea" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="14" r="5" fill="#7bd389"/><path d="M20 18h24" stroke="#fff" stroke-width="2" opacity=".6"/>',
marcas:'<path d="M12 24h40l-4 30H16z" fill="#6ea8fe"/><path d="M23 28v-8a9 9 0 0 1 18 0v8" stroke="#1d3c8f" stroke-width="4" fill="none"/><circle cx="32" cy="40" r="6" fill="#fff"/>',
musica:'<path d="M24 46V16l26-5v30" stroke="#a58bff" stroke-width="5" fill="none"/><circle cx="18" cy="46" r="7" fill="#a58bff"/><circle cx="44" cy="42" r="7" fill="#a58bff"/>',
animais:'<path d="M14 14l10 8h16l10-8 1 18c0 12-8 20-19 20S13 44 13 32z" fill="#f28c28"/><circle cx="24" cy="32" r="3" fill="#22262e"/><circle cx="40" cy="32" r="3" fill="#22262e"/><path d="M28 40l4 4 4-4z" fill="#22262e"/><path d="M24 47q8 5 16 0" fill="#fff"/>',
ciencia:'<path d="M26 10h12M28 10v14L14 48c-2 4 0 6 4 6h28c4 0 6-2 4-6L36 24V10" stroke="#dfe7f2" stroke-width="3" fill="none"/><path d="M21 38h22l6 10c1 3 0 4-3 4H18c-3 0-4-1-3-4z" fill="#5cc8c2"/><circle cx="28" cy="45" r="3" fill="#fff" opacity=".7"/><circle cx="37" cy="42" r="2" fill="#fff" opacity=".7"/>',
brasil:'<rect x="6" y="14" width="52" height="36" rx="4" fill="#1b9a4a"/><path d="M32 18l22 14-22 14L10 32z" fill="#ffd400"/><circle cx="32" cy="32" r="9" fill="#1d3c8f"/><path d="M24 30c6-2 12 0 16 5" stroke="#fff" stroke-width="2" fill="none"/>',
mundo:'<circle cx="32" cy="32" r="22" fill="#3b8fe0"/><path d="M18 20c6-4 12-2 12 4s-6 4-6 10-4 4-8 0c-2-6 0-12 2-14zM38 14c8 2 14 8 15 14-4 4-10 2-12-2s-6-6-3-12zM34 38c6-2 12 0 12 4s-6 10-9 10-6-10-3-14z" fill="#7bd389"/>',
famosos:'<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#ffd400"/><circle cx="27" cy="31" r="2.500" fill="#22262e"/><circle cx="37" cy="31" r="2.500" fill="#22262e"/><path d="M26 37q6 5 12 0" stroke="#22262e" stroke-width="2.500" fill="none"/>',
gringos:'<path d="M8 27h22c0 8-3 14-10 14S9 36 8 27zM34 27h22c-1 9-5 14-12 14s-10-6-10-14z" fill="#22262e"/><path d="M8 27h48" stroke="#22262e" stroke-width="4"/><path d="M13 31l5 6M39 31l5 6" stroke="#8fe3ff" stroke-width="3"/><path d="M24 50q8 5 16 0" stroke="#e5484d" stroke-width="4" fill="none" stroke-linecap="round"/>',
personagens:'<path d="M32 8c13 0 20 6 20 17 0 15-9 29-20 29S12 40 12 25C12 14 19 8 32 8z" fill="#e5484d"/><path d="M17 26c5-3 10-2 12 4-4 4-10 3-12-4zM47 26c-5-3-10-2-12 4 4 4 10 3 12-4z" fill="#fff"/><path d="M26 43q6 4 12 0" stroke="#22262e" stroke-width="3" fill="none"/>',
road:'<path d="M10 40h44v6a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#1f58b5"/><path d="M14 40l5-13h26l5 13z" fill="#3b8fe0"/><path d="M21 30h9v8H18zM34 30h9l3 8H34z" fill="#dff3ff"/><circle cx="20" cy="49" r="6" fill="#22262e"/><circle cx="44" cy="49" r="6" fill="#22262e"/><path d="M22 27l3-11h18l-2 11z" fill="#ffb547"/>'};
CATI.comidas=CATI.comida;
const catIcon=(k,cls='')=>`<svg class="cati ${cls}" viewBox="0 0 64 64" aria-hidden="true">${CATI[k]||CATI.objetos}</svg>`;

/* ---- voz do narrador (Web Speech) ---- */
const Voice={say(t){try{if(!window.speechSynthesis)return toast('Este navegador não fala em voz alta.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/[“”]/g,''));u.lang='pt-BR';u.rate=.95;u.pitch=.9;
 const v=speechSynthesis.getVoices().find(v=>/pt[-_]BR/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}};
ACT.say=v=>Voice.say(v);
const sayBtn=t=>`<button class="ib sm" data-a="say" data-v="${esc(t)}" aria-label="Ler em voz alta" title="Ler em voz alta">${IC('voice')}</button>`;

/* ---- confete ---- */
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);const x=c.getContext('2d');
 const W=c.width=innerWidth,H=c.height=innerHeight,cols=['#ffb547','#ff5a5f','#ffe066','#7bd389','#6ec3ff','#f78fd1'];const P=Array.from({length:140},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*16-4,r:4+Math.random()*5,c:cols[rnd(cols.length)],a:Math.random()*6,s:(Math.random()-.5)*.4}));
 let t=0;(function f(){t++;x.clearRect(0,0,W,H);for(const p of P){p.vy+=.45;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()}if(t<150)requestAnimationFrame(f);else c.remove()})()}

/* ---- carimbos e efeitos de tela ---- */
function fx(txt,kind='ok',ms=1000){for(const o of document.querySelectorAll('.fx'))o.remove();const d=document.createElement('div');d.className='fx fx-'+kind;d.setAttribute('aria-hidden','true');d.innerHTML=`<span>${esc(txt)}</span>`;document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}
/* listas que abrem e fecham sem perder o estado */
const fold=(k,sum,body,open)=>`<details class="${k.split(' ')[0]}" data-k="d-${k}" ${open?'open':''}><summary>${sum}</summary>${body}</details>`;
/* pódio com os rostos */
function podium(rows){const top=rows.slice(0,3),rest=rows.slice(3);const ord=top.length>1?[1,0,2]:[0];
 return `<div class="podium n${top.length}">${ord.filter(i=>top[i]).map(i=>{const r=top[i];return `<div class="pd p${r.pos}" style="--i:${i}">${av(r.id,r.n,'xl')}<b>${esc(r.n)}</b><span class="pd-b"><i>${r.pos}º</i><em>${r.v}</em></span></div>`}).join('')}</div>${rest.length?`<ol class="pd-rest">${rest.map(r=>`<li><i>${r.pos}º</i>${av(r.id,r.n,'sm')}<span>${esc(r.n)}</span><b>${r.v}</b></li>`).join('')}</ol>`:''}`}
const ranked=(ids,score,names,fmt=v=>v)=>{const s=ids.slice().sort((a,b)=>score(b)-score(a));let pos=0,last=null;return s.map((id,i)=>{const v=score(id);if(v!==last){pos=i+1;last=v}return{id,n:names(id),v:fmt(v),pos}})};
/* nomes no modo de um celular */
function nameBox(key,act,del,names,ph='Nome do jogador'){return `<section class="roster"><div class="addrow"><input id="nb-${key}" data-inp="${key}" data-enter="${act}" maxlength="18" autocomplete="off" enterkeyhint="done" placeholder="${ph}" value="${esc(S.show['inp_'+key]||'')}" aria-label="${ph}"><button class="btn" data-a="${act}" aria-label="Adicionar jogador">${IC('plus')}</button></div>
 <ul class="faces">${names.map((n,i)=>`<li data-k="n-${esc(n)}">${av('p'+i,n,'lg')}<span>${esc(n)}</span><button class="mini" data-a="${del}" data-v="${i}" aria-label="Remover ${esc(n)}">${IC('x')}</button></li>`).join('')}</ul>${names.length?'':'<p class="muted c">Coloque os nomes de quem vai jogar.</p>'}</section>`}
function addName(key,store){const v=clean(S.show['inp_'+key]);if(!v)return;const L=S.L;if(L.names.length>=16)return toast('O limite é de 16 jogadores.');if(L.names.some(n=>n.toLowerCase()===v.toLowerCase()))return toast(`Já tem ${v} na lista. Use um apelido.`);
 L.names.push(v);S.show['inp_'+key]='';LS.set(store,L.names);const e=$('#nb-'+key);if(e)e.value='';Snd.tap();App.render();if(e)e.focus()}
/* capa de cada jogo */
const cover=(gid,sub)=>`<header class="cover g-${gid}"><div class="cover-a">${GART[gid]()}</div><div class="cover-t"><h2>${GAMES[gid].name}</h2><p>${sub}</p></div></header>`;

/* ---- como jogar ---- */
const HOW={
cidade:['Cada jogador recebe um papel secreto: Família (os assassinos), Detetive, Doutor, Cidadão e, se quiser, o Lunático.','À noite, a Família escolhe uma vítima, o Doutor protege alguém e o Detetive investiga uma pessoa. No modo online, tudo é feito no celular e todo mundo mexe no aparelho para ninguém se entregar.','De manhã, o jornal conta o que aconteceu. A cidade debate e vota em quem vai preso.','A cidade vence quando prende toda a Família. A Família vence quando empata em número com os inocentes. O Lunático vence sozinho se for preso na votação.','No modo Deus, o anfitrião não joga: vê papéis, alvos, investigações e votos ao vivo, avança as fases e pode ler a narração em voz alta.'],
naopode:['Dois times. Na sua vez, você faz seu time adivinhar a palavra do card sem falar as 5 palavras proibidas, nem partes delas.','Acertou: ponto para o seu time. Falou uma proibida: ponto para o time rival e passa para o próximo card.','No online, o time rival vê o mesmo card e tem o botão PROIBIDA! para apertar na hora.','Os últimos 10 segundos bipam. Ao fim das vezes, vence quem fizer mais pontos.'],
quem:['Cada um recebe uma identidade secreta: um famoso, personagem, animal, objeto…','No online, seu celular mostra a carta de todo mundo, menos a sua. Na sua vez, faça perguntas de sim ou não para a turma e tente adivinhar.','Chutou errado, a vez passa. Acertou, você está fora e ganha uma posição no pódio. Cada um pode pedir uma dica por partida.','No modo um celular, quem joga põe o celular na testa e a turma dá dicas: toque à direita quando acertar e à esquerda para passar.'],
duvido:['Na sua vez, você recebe um fato curioso e só você vê se ele é verdade ou mentira.','Conte o fato com toda a convicção do mundo, como se fosse verdade.','A turma vota Acredito ou Eu duvido. Quem marca “Tenho certeza” ganha 2 pontos se acertar, mas perde 1 se errar.','Quem acerta ganha ponto. O contador ganha 1 ponto para cada pessoa que conseguiu enganar.'],
botao:['Puxe um botão do seu time para trás, como um estilingue, e solte. Quanto mais puxa, mais forte o chute.','Se o seu botão tocar a bola, você joga de novo, até 3 toques. Errou a bola, a vez passa.','Acertar um botão adversário antes da bola é falta: a posse muda e o juiz pode dar amarelo. Dois amarelos e o botão é expulso. Falta dentro da própria área é pênalti.','Times com mais estrelas chutam mais forte, e o botão com estrela é o craque. No modo Copa, você leva seu time por quartas, semifinal e final contra a máquina.']};
ACT.help=v=>{S.help=v;App.render();setTimeout(()=>{const b=$('.sheet .ib');b&&b.focus()},30)};
ACT.helpx=()=>{S.help=null;App.render()};
function helpSheet(){if(!S.help)return '';const g=GAMES[S.help];return `<div class="scrim" data-a="helpx"></div><section class="sheet g-${S.help}" role="dialog" aria-modal="true" aria-label="Como jogar ${esc(g.name)}"><header><h2>Como jogar</h2><button class="ib" data-a="helpx" aria-label="Fechar">${IC('x')}</button></header><p class="sheet-g">${g.name}</p><ol>${HOW[S.help].map(t=>`<li>${esc(t)}</li>`).join('')}</ol></section>`}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.help)ACT.helpx()});

/* ---- som ---- */
ACT.snd=()=>{Snd.vol=Snd.vol?0:.8;LS.set('vol',Snd.vol);if(Snd.vol)Snd.ok();App.render(true)};
const sndBtn=()=>`<button class="ib" data-a="snd" aria-label="${Snd.vol?'Desligar som':'Ligar som'}" title="${Snd.vol?'Desligar som':'Ligar som'}">${IC(Snd.vol?'snd':'mute')}</button>`;


/* ---- capas ilustradas ---- */
const skyline=(c,win,y=0)=>`<g transform="translate(0 ${y})"><g fill="${c}"><path d="M0 180V96h26v-14h22v20h14V64h8l6-22 6 22h8v44h12V84h30v-8h12v36h10V58h10V44h6V28h3v16h6v14h10v50h14V90h34v-10h10v26h12V70h28v34h10V60l14-10 14 10v46h16V88h30v92z"/></g><g fill="${win}">${[[8,108],[16,122],[34,96],[34,112],[72,78],[80,94],[72,110],[112,96],[124,110],[136,92],[160,70],[168,88],[160,104],[198,102],[214,116],[206,96],[250,84],[262,100],[250,116],[288,72],[298,90],[288,106],[326,100],[340,114],[336,96]].map(([x,yy],i)=>`<rect class="w w${i%4}" x="${x}" y="${yy}" width="5" height="7"/>`).join('')}</g></g>`;
const discSvg=(x,y,r,c1,c2,t='')=>`<g transform="translate(${x} ${y})"><ellipse cx="3" cy="5" rx="${r}" ry="${r*.95}" fill="#000" opacity=".25"/><circle r="${r}" fill="${c2}"/><circle r="${r*.76}" fill="${c1}"/><circle r="${r*.76}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/><path d="M${-r*.55} ${-r*.3}a${r*.65} ${r*.65} 0 0 1 ${r*.7} ${-r*.35}" stroke="#fff" stroke-opacity=".55" stroke-width="${r*.12}" fill="none" stroke-linecap="round"/>${t?`<text y="${r*.24}" text-anchor="middle" font-family="Bungee" font-size="${r*.62}" fill="${c2}">${t}</text>`:''}</g>`;
const faceAt=(seed,x,y,s,rot=0)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${faceSvg(seed).replace(/<svg[^>]*>|<\/svg>/g,'').replace(/<rect width="64" height="64"[^>]*>/,'')}</svg>`;
const GART={
cidade:()=>`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="#16203c"/><g fill="#f3dc9a">${[[30,20],[70,44],[120,16],[158,40],[210,14],[330,60],[345,20],[190,56],[20,62]].map(([x,y],i)=>`<circle class="st st${i%3}" cx="${x}" cy="${y}" r="1.600"/>`).join('')}</g><circle cx="282" cy="46" r="26" fill="#f3dc9a"/><circle cx="273" cy="39" r="4" fill="#e2c67c"/><circle cx="291" cy="52" r="6" fill="#e2c67c"/><circle cx="288" cy="34" r="2.500" fill="#e2c67c"/><path d="M120 180L30 0h70z" fill="#f3dc9a" opacity=".08"/><path d="M210 180L330 0h-60z" fill="#f3dc9a" opacity=".06"/>${skyline('#0c1326','#e9c46a')}<rect y="164" width="360" height="16" fill="#070b16"/><g transform="translate(168 88)"><path d="M-6 92c0-26 8-34 26-34s26 8 26 34z" fill="#05080f"/><circle cx="20" cy="44" r="13" fill="#05080f"/><path d="M-4 38c12 5 36 5 48 0-4-4-9-5-12-6-1-11-4-14-12-14S9 21 8 32c-3 1-8 2-12 6z" fill="#05080f"/><path d="M7 33c9 3 17 3 26 0" stroke="#c8102e" stroke-width="3" fill="none"/><path d="M16 60l4 24 4-24z" fill="#c8102e"/></g></svg>`,
naopode:()=>`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="180" fill="#c5262b"/><g fill="#d83a36">${Array.from({length:12},(_,i)=>`<path d="M238 92L${238+400*Math.cos(i*Math.PI/6)} ${92+400*Math.sin(i*Math.PI/6)}L${238+400*Math.cos(i*Math.PI/6+.24)} ${92+400*Math.sin(i*Math.PI/6+.24)}z"/>`).join('')}</g><g transform="rotate(-8 90 90)"><rect x="42" y="22" width="112" height="140" rx="14" fill="#fff4ea"/><rect x="42" y="22" width="112" height="46" rx="14" fill="#ffc14d"/><text x="98" y="54" text-anchor="middle" font-family="Bungee" font-size="21" fill="#7a1620">PIZZA</text><g font-family="Figtree" font-weight="800" font-size="14" fill="#7a2a20" text-anchor="middle"><text x="98" y="90">queijo</text><text x="98" y="110">massa</text><text x="98" y="130">forno</text><text x="98" y="150">fatia</text></g><g stroke="#e5484d" stroke-width="3.500" stroke-linecap="round"><path d="M70 85h56M72 105h52M74 125h48M76 145h44"/></g></g>${faceAt(77,172,30,150)}<g transform="translate(247 128) rotate(-7)"><rect x="-32" y="-11" width="64" height="22" rx="4" fill="#ffe066"/><path d="M-24 0h48" stroke="#22262e" stroke-width="3" stroke-dasharray="6 5"/></g></svg>`,
quem:()=>`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="#f2cf3b"/><g fill="#e6bd22">${Array.from({length:24},(_,i)=>`<circle cx="${(i%8)*48+((i/8|0)%2)*24}" cy="${(i/8|0)*56+18}" r="7"/>`).join('')}</g>${faceAt(5,8,66,116)}${faceAt(12,236,66,116)}${faceAt(31,108,44,144)}${[[66,86,'Pelé',-6],[294,86,'Shrek',7],[180,72,'?',-2]].map(([x,y,t,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-32" y="-24" width="64" height="42" fill="#fffbe0"/><rect x="-32" y="-24" width="64" height="9" fill="#f3e6a0"/><text y="10" text-anchor="middle" font-family="Bungee" font-size="${t==='?'?26:16}" fill="#2a2208">${t}</text></g>`).join('')}</svg>`,
duvido:()=>`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="#a31a68"/><circle cx="90" cy="180" r="150" fill="#b8257a"/><circle cx="90" cy="180" r="100" fill="#c93588"/>${faceAt(9,20,50,140)}<path d="M92 122l96-10a7 7 0 0 1 0 14l-96 2z" fill="#e3a673"/><path d="M182 112a7 7 0 0 1 6 14" stroke="#c68553" stroke-width="2" fill="none"/><g transform="translate(196 22)"><path d="M0 0h140a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12H26L-6 86 4 60A12 12 0 0 1-12 56V12A12 12 0 0 1 0 0z" fill="#fff0f6"/><text x="70" y="31" text-anchor="middle" font-family="Figtree" font-weight="800" font-size="15" fill="#5a1038">Polvo tem</text><text x="70" y="51" text-anchor="middle" font-family="Figtree" font-weight="800" font-size="15" fill="#5a1038">3 corações!</text></g>${faceAt(44,214,96,86)}${faceAt(21,284,104,78)}</svg>`,
botao:()=>`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="180" fill="#2f8a4a"/>${[0,2,4,6].map(i=>`<rect x="${i*52}" width="52" height="180" fill="#37994f"/>`).join('')}<g fill="none" stroke="#eaf7e4" stroke-width="3" opacity=".9"><path d="M180 0v180"/><circle cx="180" cy="90" r="38"/><path d="M360 34h-66v112h66M360 62h-28v56h28"/></g><g stroke="#fff" stroke-width="4" fill="rgba(255,255,255,.18)"><path d="M362 58h-16v64h16"/></g><path d="M112 118Q190 60 300 84" stroke="#ffe066" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" fill="none"/>${discSvg(66,62,30,'#e23a2e','#241a18','10')}${discSvg(96,126,34,'#e23a2e','#241a18','★')}${discSvg(232,46,28,'#1f58b5','#f7f7f2','4')}${discSvg(262,138,28,'#1f58b5','#f7f7f2','2')}<circle cx="304" cy="90" r="4" fill="#000" opacity=".2"/><circle cx="302" cy="84" r="11" fill="#fff"/><path d="M302 79l5 4-2 6h-6l-2-6z" fill="#222"/></svg>`};

/* ---- início ---- */
const keep=()=>{const k=LS.get('keep',null);return k&&GAMES[k.gid]&&k.L&&Date.now()-k.at<6*3600e3?k:null};
function idCard(){return `<div class="idc"><button class="idc-f" data-a="face" aria-label="Trocar o seu rosto">${av('me',ME.name,'xxl')}<span>${IC('dice')}</span></button><div class="fld"><label for="nm">Seu nome</label><input id="nm" data-inp="name" maxlength="18" autocomplete="nickname" enterkeyhint="done" placeholder="Como a turma te chama" value="${esc(ME.name)}"><small class="hint">Toque no rosto para trocar.</small></div></div>`}
ACT.face=()=>{ME.f=Math.floor(Math.random()*1e6);LS.set('face',ME.f);Snd.tap();if(Net.role==='client')Net.push();else if(Net.role==='host'&&Net.G){const p=Net.G.players.find(x=>x.id===ME.id);if(p){p.f=ME.f;Net.publish()}}App.render()};
function homeView(){const k=keep(),inv=S.invite;
 return `<main class="home">
 <header class="marquee"><div class="bulbs" aria-hidden="true"></div><div class="mq-in"><h1><span>Marcelo</span> <span>Games</span></h1><p>Cinco jogos de festa para a turma toda.</p>${sndBtn()}</div></header>
 ${k&&!inv?`<section class="resume g-${k.gid}"><span class="rs-a">${GART[k.gid]()}</span><div><b>${GAMES[k.gid].name}</b><small>Partida em andamento neste celular</small><span class="row"><button class="btn small" data-a="keepgo">${IC('play')}Continuar</button><button class="btn ghost small" data-a="keepx">Descartar</button></span></div></section>`:''}
 <section class="joinbar ${inv?'inv':''}" aria-label="Entrar numa sala">${inv?`<h2>Você foi chamado para a sala <b>${esc(inv)}</b></h2>`:''}
  ${idCard()}
  <div class="fld"><label for="jc">Código da sala</label><div class="jrow"><input id="jc" data-inp="join" maxlength="4" autocapitalize="characters" autocomplete="off" enterkeyhint="go" placeholder="ABCD" value="${esc(S.joinCode)}"><button class="btn" data-a="join">${IC('door')}Entrar</button></div></div>
 </section>
 <h2 class="shelf-h">Escolha o jogo</h2>
 <section class="shelf">${GAME_ORDER.map((id,i)=>{const g=GAMES[id],o=S.open===id;return `<article class="gcard g-${id} ${o?'open':''}" style="--d:${i*50}ms" data-k="g-${id}">
  <button class="gtop" data-a="open" data-v="${id}" aria-expanded="${o}"><span class="gart">${GART[id]()}</span><span class="gtx"><span class="gn">${g.name}</span><span class="gl">${g.line}</span><span class="gp">${IC('users')}${g.ppl}</span></span></button>
  ${o?`<div class="gmodes"><button class="btn" data-a="local" data-v="${id}">${IC('phone')}<span><b>Um celular só</b><small>${g.localHint}</small></span></button><button class="btn alt" data-a="create" data-v="${id}">${IC('users')}<span><b>Cada um no seu</b><small>${g.onlineHint}</small></span></button><button class="lnk" data-a="help" data-v="${id}">${IC('help')}Como jogar</button></div>`:''}
 </article>`}).join('')}</section>
 <footer class="foot">Feito sob medida para o Marcelo e a turma.</footer></main>`}
ACT.open=v=>{S.open=S.open===v?null:v;App.render();if(S.open){const e=document.querySelector('.gcard.open');e&&setTimeout(()=>e.scrollIntoView({block:'nearest',behavior:'smooth'}),30)}};
ACT.home=()=>{if(Net.role)Net.leave();else{S.scr='home';App.render()}};
function needName(){if(!ME.name.trim()){toast('Coloque seu nome antes.');const e=$('#nm');if(e){e.scrollIntoView({block:'center'});e.focus()}return true}return false}
ACT.create=v=>{if(needName())return;Net.host(v)};
ACT.join=()=>{if(needName())return;const c=(S.joinCode||'').toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4){const e=$('#jc');e&&e.focus();return toast('O código tem 4 letras.')}S.invite=null;Net.join(c)};
ACT.local=v=>{S.gid=v;S.L=GAMES[v].lnew();S.scr='local';S.show={};App.render()};
ACT.keepgo=()=>{const k=keep();if(!k)return;S.gid=k.gid;S.L=k.L;S.scr='local';S.show={};if(GAMES[k.gid].lresume)GAMES[k.gid].lresume(S.L);App.render()};
ACT.keepx=()=>{LS.del('keep');App.render()};

/* ---- cascas ---- */
const barHelp=gid=>`<button class="ib" data-a="help" data-v="${gid}" aria-label="Como jogar">${IC('help')}</button>`;
function localShell(){const g=GAMES[S.gid];return `<div class="shell"><header class="bar"><button class="ib" data-a="lquit" aria-label="Sair do jogo">${IC('back')}</button><span class="btitle">${g.name}</span>${barHelp(S.gid)}${sndBtn()}</header>${g.lview(S.L)}</div>`}
ACT.lquit=()=>{if(S.L&&S.L.ph!=='setup'&&S.L.ph!=='end'&&!S.confirmQuit){S.confirmQuit=1;toast('Toque de novo para sair. A partida fica guardada.');setTimeout(()=>S.confirmQuit=0,3500);return false}S.confirmQuit=0;try{speechSynthesis.cancel()}catch(e){}try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}if(S.L&&(S.L.ph==='end'||(S.L.g&&S.L.g.ph==='end'&&!S.L.copa)))LS.del('keep');S.scr='home';S.L=null;App.render();return true};
const roomUrl=()=>{const m=document.querySelector('meta[name=mg-server]');return m?location.origin+location.pathname+'#sala-'+Net.code:''};
const qrCache={};
function qrSvg(t){if(qrCache[t])return qrCache[t];if(typeof qrcode==='undefined')return '';const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+2} ${y+2}h1v1h-1z`;return qrCache[t]=`<svg viewBox="0 0 ${n+4} ${n+4}" role="img" aria-label="QR code para entrar na sala"><rect width="${n+4}" height="${n+4}" rx="2" fill="#fffdf6"/><path d="${d}" fill="#1b1512"/></svg>`}
function onlineShell(){const G=Net.G;const host=Net.role==='host';const gid=G?G.game:'';
 const on=G?G.players.filter(p=>p.on).length:0;
 const head=`<header class="bar"><button class="ib" data-a="oquit" aria-label="Sair da sala">${IC('back')}</button><span class="btitle">${G?GAMES[gid].name:'Sala'}</span><span class="tag code" title="Código da sala">${esc(Net.code)}</span>${G?`<span class="tag ppl" title="Pessoas conectadas">${IC('users')}${on}</span>`:''}${gid?barHelp(gid):''}${sndBtn()}</header>`;
 let warn='';if(Net.T&&Net.T.kind==='bc')warn=`<p class="warn">Modo teste: só funciona entre abas deste aparelho.</p>`;
 if(Net.T&&Net.T.kind==='ws'&&!Net.conn&&G)warn+=`<p class="warn" role="alert">Reconectando…</p>`;
 else if(Net.role==='client'&&Net.hostLost)warn+=`<p class="warn" role="alert">Procurando o anfitrião da sala ${esc(Net.code)}. Peça para ele deixar o jogo aberto na tela.</p>`;
 if(!G)return `<div class="shell">${head}<main class="band center">${warn}<div class="spin" role="progressbar" aria-label="Conectando"></div><h2>Entrando na sala ${esc(Net.code)}</h2><p class="muted">Esperando o anfitrião responder. Confira se o código está certo.</p><button class="btn ghost" data-a="home">Voltar ao início</button></main></div>`;
 if(G.ph==='game'){const gm=GAMES[gid];return `<div class="shell">${head}${warn}${gm.view(G.g,G,ME.id)}</div>`}
 const gm=GAMES[gid];const cs=gm.canStart(G),url=roomUrl();
 return `<div class="shell">${head}<main class="lobby">${warn}
 <section class="codebox g-${gid}"><div class="cb-l"><span class="cb-k">Código da sala</span><strong aria-label="Código ${esc(Net.code.split('').join(' '))}">${esc(Net.code)}</strong><p>${url?'Aponte a câmera para o QR code ou mande o convite.':'A turma abre o Marcelo Games, coloca o nome e entra com esse código.'}</p></div>${url?`<div class="qr">${qrSvg(url)}</div>`:''}<button class="btn" data-a="copycode">${IC(navigator.share?'share':'copy')}${navigator.share?'Mandar convite':'Copiar convite'}</button></section>
 <section class="pl"><h3>${IC('users')}Na sala <span class="cnt">${G.players.length}</span></h3><ul class="faces">${G.players.map(p=>`<li class="${p.on?'':'off'}" data-k="pl-${esc(p.id)}">${p.id===ME.id?`<button class="idc-f" data-a="face" aria-label="Trocar o seu rosto">${av(p.id,p.n,'lg')}<span>${IC('dice')}</span></button>`:av(p.id,p.n,'lg')}<span class="pn">${esc(p.n)}</span>${p.id===G.host?`<em class="crown" title="Anfitrião">${IC('crown')}</em>`:''}${p.on?'':'<em>saiu</em>'}${host&&p.id!==ME.id?`<button class="mini" data-a="kick" data-v="${esc(p.id)}" aria-label="Remover ${esc(p.n)}">${IC('x')}</button>`:''}</li>`).join('')}</ul></section>
 <section class="cfgbox"><h3>O jogo</h3>${host?`<div class="gpick" role="radiogroup" aria-label="Escolher jogo">${GAME_ORDER.map(id=>`<button role="radio" aria-checked="${gid===id}" class="g-${id} ${gid===id?'on':''}" data-a="pickg" data-v="${id}"><span class="gpa">${GART[id]()}</span><span>${GAMES[id].name}</span></button>`).join('')}</div>`:cover(gid,gm.line)}
  <p class="muted">${gm.rules}</p><button class="lnk" data-a="help" data-v="${gid}">${IC('help')}Como jogar</button>${gm.cfgUI(G.cfg,host,G)}</section>
 ${host?`<div class="gobar"><button class="btn go" data-a="start" ${cs===true?'':'disabled'}>${IC('play')}Começar</button>${cs===true?'':`<p class="muted c">${esc(cs)}</p>`}</div>`:`<p class="wait">${IC('clock')}Esperando ${esc(pname(G,G.host))} começar a partida</p>`}
 </main></div>`}
ACT.copycode=async()=>{const u=roomUrl(),t=u?`Bora jogar Marcelo Games! Entra na sala ${Net.code}:`:`Bora jogar Marcelo Games! Abre o jogo e entra na sala ${Net.code}.`;
 if(navigator.share&&u){try{await navigator.share({title:'Marcelo Games',text:t,url:u});return}catch(e){if(e&&e.name==='AbortError')return}}
 const full=u?t+' '+u:t;try{await navigator.clipboard.writeText(full);toast('Convite copiado. É só colar no grupo.')}catch(e){toast(full)}};
ACT.oquit=()=>{if(!S.confirmQuit){S.confirmQuit=1;toast(Net.role==='host'?'Se você sair, a sala acaba para todo mundo. Toque de novo para sair.':'Toque de novo para sair da sala.');setTimeout(()=>S.confirmQuit=0,3500);return false}S.confirmQuit=0;Net.leave();return true};
ACT.pickg=v=>Net.send({k:'L.game',v});
ACT.start=()=>Net.send({k:'L.start'});
ACT.kick=v=>Net.send({k:'L.kick',id:v});
ACT.tolobby=()=>Net.send({k:'L.lobby'});
ACT.again=()=>{Net.send({k:'L.lobby'});setTimeout(()=>{const G=Net.G;if(!G)return;const c=GAMES[G.game].canStart(G);if(c!==true)return toast(c);Net.send({k:'L.start'})},60)};
const endBtns=G=>Net.role==='host'?`<div class="row ends"><button class="btn" data-a="again">${IC('play')}Jogar de novo</button><button class="btn ghost" data-a="tolobby">Voltar à sala</button></div>`:`<p class="muted c">O anfitrião decide se joga de novo.</p>`;
const lEnd=(again)=>`<div class="row ends"><button class="btn" data-a="${again}">${IC('play')}Jogar de novo</button><button class="btn ghost" data-a="lquit">Voltar ao início</button></div>`;
const winHead=(t,sub='',art='')=>`<section class="winner" data-win="1">${art||`<span class="trophy">${IC('trophy')}</span>`}<h2>${t}</h2>${sub?`<p>${sub}</p>`:''}</section>`;

/* ===================== CIDADE DORME · ROLÊ EDITION ===================== */
const CD_R={
 maf:{n:'Família',t:'Gângster da Família',d:'À noite, você e a Família escolhem uma vítima. De dia, finja inocência.'},
 det:{n:'Detetive',t:'Detetive Particular',d:'Toda noite, investigue alguém e descubra se é da Família.'},
 med:{n:'Doutor',t:'Doutor do Bairro',d:'Toda noite, proteja alguém do ataque. Não pode repetir a mesma pessoa em duas noites seguidas.'},
 cid:{n:'Cidadão',t:'Cidadão de Bem',d:'Descubra quem é da Família e convença a cidade a prendê-los.'},
 cor:{n:'Lunático',t:'O Lunático',d:'Você vence sozinho se a cidade te prender na votação. Pareça suspeito, mas sem exagero.'}};
const cdHat=(c,b,y=0)=>`<g transform="translate(0 ${y})"><path d="M44 74c28 10 84 10 112 0-6-9-20-12-28-14-3-24-12-34-28-34S75 36 72 60c-8 2-22 5-28 14z" fill="${c}"/><path d="M71 58c18 7 40 7 58 0l1 9c-19 7-41 7-60 0z" fill="${b}"/><path d="M88 30c6 6 18 6 24 0" stroke="#000" stroke-opacity=".3" stroke-width="3" fill="none"/></g>`;
const cdBust=(c)=>`<path d="M14 222c0-46 30-62 86-62s86 16 86 62z" fill="${c}"/>`;
const cdHead0=(sk)=>`<rect x="84" y="128" width="32" height="42" rx="12" fill="${sk}"/><path d="M84 146c10 8 22 8 32 0v8c-10 8-22 8-32 0z" fill="#000" opacity=".16"/><ellipse cx="65" cy="100" rx="8" ry="11" fill="${sk}"/><ellipse cx="135" cy="100" rx="8" ry="11" fill="${sk}"/><path d="M66 88c0-26 14-38 34-38s34 12 34 38c0 30-12 54-34 54S66 118 66 88z" fill="${sk}"/>`;
const CD_ART={
 maf:`${cdBust('#1c2233')}<g stroke="#46527a" stroke-width="1.500" opacity=".8">${[30,46,62,138,154,170].map(x=>`<path d="M${x} 222V${x<70?176-(x-30)*.3:164+(x-138)*.4}"/>`).join('')}</g><path d="M78 160l22 44 22-44-22 8z" fill="#f3ead4"/><path d="M94 168h12l5 34-11 20-11-20z" fill="#b3202c"/><path d="M78 158l-16 22 26 40 12-16zM122 158l16 22-26 40-12-16z" fill="#262e45"/><circle cx="146" cy="190" r="8" fill="#d7263d"/><circle cx="146" cy="190" r="3.500" fill="#8f1420"/>${cdHead0('#e0ae84')}<path d="M86 118c6-4 22-4 28 0-8 3-20 3-28 0z" fill="#1c1512"/><path d="M90 128q12 4 22-4" stroke="#5a2a20" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M110 126l22 8" stroke="#e8cf9a" stroke-width="2.500" stroke-linecap="round"/><path d="M64 72h72v28c-20 8-52 8-72 0z" fill="#0b0e18" opacity=".62"/><path d="M80 94l12 3M120 94l-12 3" stroke="#f3dc9a" stroke-width="3" stroke-linecap="round"/><path d="M99 98l-4 14h8" stroke="#a87650" stroke-width="2.500" fill="none"/>${cdHat('#141826','#b3202c')}`,
 det:`${cdBust('#a87a42')}<path d="M80 160l20 40 20-40-20 8z" fill="#f3ead4"/><path d="M95 168h10l4 30-9 16-9-16z" fill="#25324d"/><path d="M82 146l-34 12 18 44 34 18zM118 146l34 12-18 44-34 18z" fill="#c4965a"/><path d="M82 146l-34 12 18 44M118 146l34 12-18 44" stroke="#7d5628" stroke-width="2.500" fill="none"/>${cdHead0('#c98f62')}<path d="M80 92q6-5 13 0M107 92q6-5 13 0" stroke="#2a1a12" stroke-width="3" fill="none"/><circle cx="87" cy="97" r="3.500" fill="#1c1512"/><circle cx="113" cy="97" r="3.500" fill="#1c1512"/><path d="M100 98l-4 14h9" stroke="#94613c" stroke-width="2.500" fill="none"/><path d="M90 126h20" stroke="#5a2a20" stroke-width="3" stroke-linecap="round"/><g fill="#7a5236" opacity=".6">${[[80,124],[86,132],[94,136],[106,136],[114,132],[120,124]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.300"/>`).join('')}</g>${cdHat('#6b4a26','#25324d')}<g><path d="M60 130L30 176" stroke="#3a2614" stroke-width="10" stroke-linecap="round"/><circle cx="76" cy="104" r="27" fill="#dff3ff" opacity=".92"/><circle cx="76" cy="104" r="27" fill="none" stroke="#e5c26d" stroke-width="7"/><ellipse cx="78" cy="106" rx="16" ry="11" fill="#fff"/><circle cx="80" cy="106" r="8" fill="#3b6ea8"/><circle cx="80" cy="106" r="4" fill="#10131c"/><path d="M60 98q16-12 34 0" stroke="#2a1a12" stroke-width="4" fill="none"/></g>`,
 med:`${cdBust('#f1efe6')}<path d="M80 160l20 36 20-36-20 8z" fill="#9cc7dd"/><path d="M95 168h10l4 24-9 16-9-16z" fill="#2c6e74"/><path d="M80 158l-20 18 28 46 12-24zM120 158l20 18-28 46-12-24z" fill="#fffdf6"/><path d="M80 158l-20 18 28 46M120 158l20 18-28 46" stroke="#c9c5b4" stroke-width="2.500" fill="none"/><path d="M72 162c-4 36 8 44 22 46M128 162c4 26-2 36-8 42" stroke="#2b3142" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="118" cy="207" r="9" fill="#c9ced8" stroke="#2b3142" stroke-width="4"/><path d="M146 182v18M137 191h18" stroke="#c8102e" stroke-width="6" stroke-linecap="round"/>${cdHead0('#efc39a')}<path d="M66 92c-4-34 14-46 34-46s38 12 34 46c-4-16-10-24-34-24s-30 8-34 24z" fill="#b9bcc4"/><g fill="#dff3ff" fill-opacity=".55" stroke="#2b3142" stroke-width="3"><circle cx="86" cy="98" r="11"/><circle cx="114" cy="98" r="11"/></g><path d="M97 98h6" stroke="#2b3142" stroke-width="3"/><circle cx="86" cy="98" r="3.500" fill="#1c1512"/><circle cx="114" cy="98" r="3.500" fill="#1c1512"/><path d="M82 120c6-6 13-6 18-1 5-5 12-5 18 1-5 6-13 5-18 1-5 4-13 5-18-1z" fill="#b9bcc4"/><path d="M92 129q8 5 16 0" stroke="#8a4a36" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 74c20-10 48-10 68 0" stroke="#2b3142" stroke-width="6" fill="none"/><circle cx="100" cy="64" r="13" fill="#e6ebf2" stroke="#8f98a8" stroke-width="4"/><circle cx="100" cy="64" r="4" fill="#5f6b80"/>`,
 cid:`${cdBust('#e8dcc0')}<path d="M82 158l18 20 18-20" stroke="#bfae84" stroke-width="4" fill="none"/><path d="M54 168l10 54M146 168l-10 54" stroke="#8a3b22" stroke-width="11"/><path d="M100 180v42" stroke="#bfae84" stroke-width="2.500"/><circle cx="100" cy="194" r="2.500" fill="#8f8059"/><circle cx="100" cy="210" r="2.500" fill="#8f8059"/><path d="M92 168l8 6 8-6 4 12-12-4-12 4z" fill="#25324d"/>${cdHead0('#e9b98e')}<path d="M78 86l14-4M122 86l-14-4" stroke="#6b3d1c" stroke-width="4" stroke-linecap="round"/><circle cx="87" cy="97" r="6" fill="#fff"/><circle cx="113" cy="97" r="6" fill="#fff"/><circle cx="88" cy="98" r="3" fill="#1c1512"/><circle cx="112" cy="98" r="3" fill="#1c1512"/><path d="M100 100l-3 11h7" stroke="#b27d54" stroke-width="2.500" fill="none"/><g fill="#c07a4a"><circle cx="80" cy="110" r="1.500"/><circle cx="85" cy="113" r="1.500"/><circle cx="115" cy="113" r="1.500"/><circle cx="120" cy="110" r="1.500"/></g><path d="M91 127q9-5 18 0" stroke="#7a3a28" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M60 76c-4-30 18-42 44-42 22 0 38 14 36 36z" fill="#59705a"/><path d="M58 78c26-14 60-14 90 2-8 6-16 5-24 2-22-7-44-6-66 0z" fill="#3f5442"/><circle cx="103" cy="34" r="4" fill="#3f5442"/><path d="M88 38c-8 8-12 18-12 32M118 38c6 8 8 18 8 32" stroke="#3f5442" stroke-width="2" fill="none"/><g transform="translate(128 176) rotate(14)"><rect width="50" height="34" fill="#f3ead4"/><path d="M5 8h40M5 15h18M5 21h18M5 27h18M28 15h17v13H28z" stroke="#6a6250" stroke-width="2.500" fill="none"/></g>`,
 cor:`${cdBust('#4a2f7a')}<path d="M100 160v62M60 170l10 52M140 170l-10 52" stroke="#e5c26d" stroke-width="8" opacity=".9"/><path d="M50 164l16 26 16-24 18 28 18-28 16 24 16-26-26-14H76z" fill="#e5c26d"/><g fill="#d7263d"><circle cx="66" cy="192" r="6"/><circle cx="100" cy="196" r="6"/><circle cx="134" cy="192" r="6"/></g>${cdHead0('#f0c8a6')}<g fill="none" stroke="#1c1512" stroke-width="3" stroke-linecap="round"><path d="M86 97m-1 0a2 2 0 1 1 4 1a6 6 0 1 1-10-4a10 10 0 1 1 6 14"/><path d="M114 97m-1 0a2 2 0 1 1 4 1a6 6 0 1 1-10-4a10 10 0 1 1 6 14"/></g><path d="M78 116c12 4 32 4 44 0-2 16-10 22-22 22s-20-6-22-22z" fill="#7a1620"/><path d="M80 117c12 3 28 3 40 0l-2 6c-12 3-24 3-36 0z" fill="#fff"/><path d="M62 78C54 40 78 22 118 14c-14 10-16 22-6 30 12 4 24 14 26 34-20-10-56-10-76 0z" fill="#e5c26d"/><path d="M118 14c-14 10-16 22-6 30" stroke="#b8923f" stroke-width="3" fill="none"/><circle cx="120" cy="13" r="7" fill="#d7263d"/><path d="M62 78c20-10 56-10 76 0l1 9c-22-9-56-9-78 0z" fill="#4a2f7a"/><circle cx="90" cy="52" r="5" fill="#cda54c"/><circle cx="106" cy="60" r="3.500" fill="#cda54c"/>`};
const cdIcon=(r,cls='')=>`<svg class="cdi ${cls}" viewBox="0 0 200 222" role="img" aria-label="${CD_R[r].t}">${CD_ART[r]}</svg>`;

/* ---- o cenário muda com a fase ---- */
const CD_PH=[['night','moon','Noite'],['dawn','news','Jornal'],['day','talk','Debate'],['vote','ballot','Votação'],['verd','bars','Veredito']];
function cdScene(ph){const nt=ph==='night'||ph==='roles',dw=ph==='dawn',C=nt?['#16203c','#0c1326','#e9c46a']:dw?['#c65b45','#3a1f33','#ffcf7a']:ph==='day'?['#d9b36a','#4b3a2e','#6b543f']:ph==='vote'?['#a8553a','#33202a','#ffcf7a']:['#3a2740','#150f1f','#e9c46a'];
 return `<svg class="cd-sky ${ph}" viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="${C[0]}"/>${dw?`<rect y="70" width="360" height="110" fill="#e88a55"/><rect y="110" width="360" height="70" fill="#f6b866"/>`:ph==='day'?`<rect y="80" width="360" height="100" fill="#e8c88a"/>`:''}${nt||ph==='verd'?`<g fill="#f3dc9a">${[[30,30],[70,50],[120,22],[158,44],[210,24],[330,70],[240,60],[20,72],[96,66]].map(([x,y],i)=>`<circle class="st st${i%3}" cx="${x}" cy="${y}" r="1.600"/>`).join('')}</g><g class="moon"><circle cx="292" cy="52" r="24" fill="#f3dc9a"/><circle cx="284" cy="45" r="4" fill="#e2c67c"/><circle cx="300" cy="58" r="5.500" fill="#e2c67c"/></g>`:`<circle class="sunr" cx="${dw?180:286}" cy="${dw?118:50}" r="${dw?34:24}" fill="${dw?'#ffe39a':'#fff0c2'}"/>`}
 ${skyline(C[1],C[2])}${ph==='vote'?`<g transform="translate(146 92)"><rect x="0" y="34" width="68" height="52" rx="3" fill="#e5c26d"/><rect x="-5" y="28" width="78" height="10" rx="2" fill="#b8923f"/><rect x="20" y="31" width="28" height="4" fill="#2a1a12"/><path class="bal" d="M22 4h24v28H22z" fill="#fffbe9"/><path class="bal" d="M27 14l4 5 9-10" stroke="#c8102e" stroke-width="3" fill="none"/></g>`:''}${ph==='verd'?`<g stroke="#0a0f1d" stroke-width="9">${[24,76,128,180,232,284,336].map(x=>`<path d="M${x} 0v180"/>`).join('')}</g><path d="M0 16h360" stroke="#0a0f1d" stroke-width="12"/>`:''}</svg>`}
function cdAssign(ids,cfg){const n=ids.length;let m=cfg.maf>0?cfg.maf:(n<=6?1:n<=9?2:3);m=Math.max(1,Math.min(m,Math.floor((n-1)/2)));
 let r=[];for(let i=0;i<m;i++)r.push('maf');if(cfg.det)r.push('det');if(cfg.med)r.push('med');if(cfg.cor&&n>=6)r.push('cor');r=r.slice(0,n);while(r.length<n)r.push('cid');
 r=shuffle(r);const P={};ids.forEach((id,i)=>P[id]={r:r[i],al:1,ok:0});return P}
const cdAlive=g=>g.ord.filter(id=>g.P[id].al);
const cdOf=(g,r)=>g.ord.filter(id=>g.P[id].r===r);
function cdWin(g){const al=cdAlive(g),m=al.filter(id=>g.P[id].r==='maf').length;if(!m)return 'cid';if(m>=al.length-m)return 'maf';return null}
function cdCheck(g){if(!g.win)g.win=cdWin(g);if(g.win){g.ph='end';return true}return false}
function cdNight(g){g.n={};g.rd={};g.mt=null;g.night++;g.ph='night'}
function cdMafTarget(g){if(g.mt&&g.P[g.mt]&&g.P[g.mt].al)return g.mt;const c={};for(const id of cdOf(g,'maf'))if(g.P[id].al&&g.n[id])c[g.n[id]]=(c[g.n[id]]||0)+1;
 const ks=Object.keys(c);if(!ks.length)return null;const mx=Math.max(...ks.map(k=>c[k]));const top=ks.filter(k=>c[k]===mx).sort();return top[seedOf(g.night+top.join())%top.length]}
function cdResolve(g){const t=cdMafTarget(g);const med=cdOf(g,'med').find(id=>g.P[id].al);const mt=med?g.n[med]||null:null;
 let k=null,sv=0;if(t){if(t===mt)sv=1;else{k=t;g.P[t].al=0}}g.ev={k,sv};g.lastMed=mt;g.day++;(g.lg=g.lg||[]).push({t:'n',d:g.night,k,sv,a:t||0});if(g.lg.length>14)g.lg.shift()}
function cdVerdict(g){const c={};for(const id of cdAlive(g)){const v=g.V[id];if(v)c[v]=(c[v]||0)+1}const ks=Object.keys(c);let o=null;
 if(ks.length){const mx=Math.max(...ks.map(k=>c[k]));const top=ks.filter(k=>c[k]===mx);if(top.length===1&&top[0]!=='0')o=top[0]}
 if(o){g.P[o].al=0;if(g.P[o].r==='cor')g.win='cor'}g.vr={o,c};(g.lg=g.lg||[]).push({t:'v',d:g.day,o:o||0});if(g.lg.length>14)g.lg.shift()}
function cdAdvance(g,cfg,now){switch(g.ph){
 case 'roles':cdNight(g);break;
 case 'night':cdResolve(g);g.ph='dawn';g.at=now+9000;break;
 case 'dawn':if(cdCheck(g))break;g.ph='day';g.end=now+(cfg.talk||120)*1000;break;
 case 'day':g.ph='vote';g.V={};g.end=0;break;
 case 'vote':cdVerdict(g);g.ph='verd';g.at=now+9000;break;
 case 'verd':if(cdCheck(g))break;cdNight(g);break}}
const cdNightDone=(g,id)=>!!g.rd[id];

GAMES.cidade={key:g=>'',name:'Cidade Dorme',line:'Rolê Edition. Nova York, 1939. A Família ataca à noite.',ppl:'4 a 16 jogadores',
 localHint:'Um narrador conduz com o celular',onlineHint:'Deus controla tudo do celular dele',
 rules:'Cada um recebe um papel secreto no próprio celular. À noite, a Família, o Detetive e o Doutor agem pelo celular; de dia, todo mundo debate e vota.',
 cfg0:()=>({narr:'deus',maf:0,det:1,med:1,cor:0,reveal:1,talk:120}),
 cfgUI(c,on,G){return row('Narrador',seg('narr',[['deus','Deus (o anfitrião)'],['auto','Automático']],c.narr,on))+
  row('Família',seg('maf',[[0,'Automático'],[1,'1'],[2,'2'],[3,'3']],c.maf,on))+
  row('Papéis especiais',seg('det',[[1,'Com Detetive'],[0,'Sem']],c.det,on)+seg('med',[[1,'Com Doutor'],[0,'Sem']],c.med,on)+seg('cor',[[0,'Sem Lunático'],[1,'Com Lunático']],c.cor,on))+
  row('Ao ser eliminado',seg('reveal',[[1,'Revela o papel'],[0,'Papel em segredo']],c.reveal,on))+
  row('Tempo de debate',seg('talk',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']],c.talk,on))+
  (c.narr==='deus'?`<p class="muted">No modo Deus, o anfitrião não joga: ele vê os papéis e as escolhas de todos em tempo real e avança as fases.</p>`:`<p class="muted">No modo automático, o anfitrião também joga e o jogo avança sozinho quando todos agem.</p>`)},
 players(G){return G.players.filter(p=>!(G.cfg.narr==='deus'&&p.id===G.host))},
 canStart(G){const n=this.players(G).length;return n>=4?true:`Precisa de pelo menos 4 jogadores${G.cfg.narr==='deus'?' além do Deus':''} (agora: ${n}).`},
 init(G){const ids=shuffle(this.players(G).map(p=>p.id));return{ph:'roles',night:0,day:0,P:cdAssign(ids,G.cfg),ord:ids,n:{},rd:{},dr:{},V:{},mt:null,lastMed:null,ev:null,vr:null,end:0,at:0,win:null}},
 act(g,pid,a,G){const P=g.P,me=P[pid],ctl=pid===G.host,now=Date.now();
  switch(a.k){
   case 'ok':if(g.ph==='roles'&&me)me.ok=1;break;
   case 'nt':{if(g.ph!=='night'||!me||!me.al||g.rd[pid])return;const t=a.t;if(!P[t]||!P[t].al)return;
    if(me.r==='maf'){if(P[t].r==='maf')return;g.n[pid]=t}
    else if(me.r==='det'){if(g.n[pid]||t===pid)return;g.n[pid]=t;(g.dr[pid]=g.dr[pid]||[]).push([t,P[t].r==='maf'?1:0])}
    else if(me.r==='med'){if(t===g.lastMed)return;g.n[pid]=t}
    else{if(t===pid)return;g.n[pid]=t}break}
   case 'rd':if(g.ph==='night'&&me&&me.al&&g.n[pid])g.rd[pid]=1;break;
   case 'vote':if(g.ph==='vote'&&me&&me.al&&(a.t==='0'||(P[a.t]&&P[a.t].al&&a.t!==pid)))g.V[pid]=a.t;break;
   case 'go':if(ctl&&g.ph!=='end')cdAdvance(g,G.cfg,now);break;
   case 'mt':if(ctl&&G.cfg.narr==='deus'&&g.ph==='night')g.mt=g.mt===a.t?null:a.t;break;
   case 'kill':if(ctl&&P[a.t]&&G.cfg.narr==='deus'){P[a.t].al=0;if(g.ph!=='night')cdCheck(g)}break;
   case 'rev':if(ctl&&P[a.t]&&G.cfg.narr==='deus')P[a.t].al=1;break;
   case 'add':if(ctl&&g.end)g.end=Math.max(now,g.end)+(a.s|0)*1000;break;
   case 'stop':if(ctl&&g.ph==='day')g.end=now;break}},
 tick(g,now,G){if(G.cfg.narr!=='auto'){return false}const al=cdAlive(g);
  if((g.ph==='roles'&&g.ord.every(id=>g.P[id].ok))||(g.ph==='night'&&al.every(id=>g.rd[id]))||((g.ph==='dawn'||g.ph==='verd')&&now>=g.at)||(g.ph==='day'&&now>=g.end)||(g.ph==='vote'&&al.every(id=>g.V[id]))){cdAdvance(g,G.cfg,now);return true}return false},
 view(g,G,me){if(G.cfg.narr==='deus'&&me===G.host)return cdDeus(g,G);const p=g.P[me];
  const hdr=cdHead(g);if(g.ph==='end')return `<main class="cd">${hdr}${cdEnd(g,G)}${endBtns(G)}</main>`;
  if(!p)return `<main class="cd">${hdr}<p class="lead">Você está assistindo esta partida.</p>${cdPublic(g,G)}</main>`;
  if(!p.al)return `<main class="cd">${hdr}<div class="cd-ghost">${av(me,pname(G,me),'xxl')}<h2>Você virou fantasma</h2><p>Agora você vê tudo, mas não pode contar nada para os vivos.</p></div>${cdTable(g,G,false)}${cdAutoCtl(g,G,me)}</main>`;
  let b='';
  if(g.ph==='roles')b=cdRoleCard(g,G,me,()=>p.ok?`<p class="wait">Esperando todos verem seus papéis…</p>`:`<button class="btn deco" data-a="cd.ok">Entendi, estou pronto</button>`);
  else if(g.ph==='night')b=cdNightView(g,G,me);
  else if(g.ph==='dawn')b=cdPaper(g,G);
  else if(g.ph==='day')b=`<section class="cd-day">${g.end?ring(g.end,(G.cfg.talk||120)*1000,'xl'):''}<p>Quem é da Família? Defendam-se, acusem, desconfiem.</p></section>${cdPublic(g,G)}`;
  else if(g.ph==='vote')b=cdVote(g,G,me);
  else if(g.ph==='verd')b=cdVerdView(g,G);
  return `<main class="cd">${hdr}${b}${cdMyRole(g,me)}${cdAutoCtl(g,G,me)}</main>`},
 onState(G){const g=G.g,k=g.ph+g.night+g.day;if(k!==this._k){if(this._k!==undefined&&g.ph!=='roles')({night:()=>Snd.night(),dawn:()=>Snd.morning(),vote:()=>Snd.beep(),verd:()=>Snd.gavel()}[g.ph]||(()=>{}))();this._k=k;S.show.cdcard=false}},
 lnew:()=>({ph:'setup',cfg:{maf:0,det:1,med:1,cor:0,reveal:1,talk:120},names:LS.get('cdNames',[]),i:0,g:null,st:0}),
 lview:cdLocal,
 ltick(now){const L=S.L;if(L&&L.g&&L.ph==='day'&&L.g.end&&now>=L.g.end&&!L.dayDone){L.dayDone=1;App.render()}}};

function cdHead(g){const t={roles:'Papéis secretos',night:'Noite '+g.night,dawn:'Amanhecer',day:'Dia '+g.day,vote:'Votação',verd:'Veredito',end:'Fim de jogo'}[g.ph];if(g.ph==='end')return '';
 return `<header class="cd-stage" data-k="st-${g.ph}">${cdScene(g.ph)}<h2>${t}</h2>${g.ph==='roles'?'':`<ol class="cd-steps" aria-label="Fases">${CD_PH.map(([k,ic,n])=>`<li class="${k===g.ph?'on':''}" ${k===g.ph?'aria-current="step"':''}>${IC(ic)}<span>${n}</span></li>`).join('')}</ol>`}</header>`}
function cdMyRole(g,me){const p=g.P[me];if(!p)return '';const k='cdr';return fold('myrole','Meu papel',`<div>${cdIcon(p.r)}<p><b>${CD_R[p.r].t}</b><span>${CD_R[p.r].d}</span></p></div>`)}
const skyMini=`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" stroke-width="1"/><path d="M22 88V62h10V48h10v14h6V30l12-16 12 16v32h6V48h10v14h10v26z" fill="currentColor"/><path d="M84 26a11 11 0 1 0 8 17 9 9 0 0 1-8-17z" fill="currentColor"/></svg>`;
function cdRoleCard(g,G,me,foot){const p=g.P[me];const shown=S.show.cdcard;const mates=p.r==='maf'?cdOf(g,'maf').filter(x=>x!==me).map(x=>pname(G,x)):[];
 return `<button class="cd-card ${shown?'up':''}" data-a="cd.flip" aria-label="Mostrar ou esconder seu papel">${shown?`<span class="sun"></span>${cdIcon(p.r)}<span class="cd-rt">${CD_R[p.r].t}</span><span class="cd-rd">${CD_R[p.r].d}</span>${mates.length?`<span class="cd-rd">Sua Família: <b>${mates.map(esc).join(', ')}</b></span>`:''}<span class="cd-hint">Toque para esconder</span>`:`<span class="cd-deck">${skyMini}</span><span class="cd-rt">Seu papel</span><span class="cd-hint">Toque para ver, sem ninguém olhando</span>`}</button>${foot?foot():''}`}
ACT['cd.flip']=()=>{S.show.cdcard=!S.show.cdcard;App.render()};
ACT['cd.ok']=()=>{S.show.cdcard=false;Net.send({k:'ok'})};
function cdGrid(g,G,ids,cur,act,dis={},who={}){return `<div class="cd-grid">${ids.map(id=>`<button class="cd-p ${cur===id?'on':''}" data-k="p-${esc(id)}" data-a="${act}" data-v="${esc(id)}" aria-pressed="${cur===id}" ${dis[id]?'disabled':''}>${av(id,pname(G,id),'xl')}<span>${esc(pname(G,id))}</span>${who[id]&&who[id].length?`<small class="who">${who[id].map(w=>av(w,pname(G,w),'xs')).join('')}<i>${who[id].length}</i></small>`:''}${dis[id]?`<small>${dis[id]}</small>`:''}</button>`).join('')}</div>`}
function cdNightView(g,G,me){const p=g.P[me];const al=cdAlive(g);
 if(g.rd[me])return `<section class="sleep"><div class="zz" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></div><div class="bed">${av(me,pname(G,me),'xxl')}</div><h2>Você está dormindo</h2><p>Aguarde o amanhecer. Deixe o celular quietinho.</p><p class="muted">${cdAlive(g).filter(id=>g.rd[id]).length} de ${cdAlive(g).length} já dormiram.</p></section>`;
 const cur=g.n[me];let h='',sub='';
 if(p.r==='maf'){const mates=cdOf(g,'maf');const tags={};for(const m of mates)if(g.n[m]&&g.P[m].al)(tags[g.n[m]]=tags[g.n[m]]||[]).push(m);
  h='Família, escolham a vítima';sub='Combinem baixinho. Vale a escolha da maioria.';return `<section class="cd-act r-maf"><h3>${h}</h3><p>${sub}</p>${cdGrid(g,G,al.filter(id=>g.P[id].r!=='maf'),cur,'cd.nt',{},tags)}${cdSleepBtn(cur)}</section>`}
 if(p.r==='det'){const res=(g.dr[me]||[]);const last=cur&&res[res.length-1];
  const hist=res.length?`<ul class="det">${res.map(([t,m],i)=>`<li>Noite ${i+1}: <b>${esc(pname(G,t))}</b> ${m?'<span class="bad">é da Família</span>':'é inocente'}</li>`).join('')}</ul>`:'';
  if(cur)return `<section class="cd-act"><h3>Resultado da investigação</h3><div class="verdict ${last[1]?'bad':''}">${av(last[0],pname(G,last[0]),'xl')}<p>${esc(pname(G,last[0]))} <b>${last[1]?'é da Família':'é inocente'}</b></p></div>${hist}${cdSleepBtn(cur)}</section>`;
  return `<section class="cd-act"><h3>Detetive, quem você investiga?</h3><p>Só uma pessoa por noite.</p>${cdGrid(g,G,al.filter(id=>id!==me),cur,'cd.nt')}${hist}</section>`}
 if(p.r==='med'){const dis={};if(g.lastMed&&g.P[g.lastMed]&&g.P[g.lastMed].al)dis[g.lastMed]='protegido ontem';
  return `<section class="cd-act"><h3>Doutor, quem você protege?</h3><p>Pode ser você mesmo.</p>${cdGrid(g,G,al,cur,'cd.nt',dis)}${cdSleepBtn(cur)}</section>`}
 return `<section class="cd-act"><h3>Em quem você desconfia?</h3><p>Todo mundo mexe no celular à noite, assim ninguém se entrega.</p>${cdGrid(g,G,al.filter(id=>id!==me),cur,'cd.nt')}${cdSleepBtn(cur)}</section>`}
const cdSleepBtn=cur=>`<button class="btn deco" data-a="cd.rd" ${cur?'':'disabled'}>Confirmar e dormir</button>`;
ACT['cd.nt']=v=>{Snd.tap();Net.send({k:'nt',t:v})};
ACT['cd.rd']=()=>Net.send({k:'rd'});
const cdPhoto=(id,G,k)=>`<figure class="ph ${k}"><div>${id?av(id,pname(G,id),''):k==='calm'?`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="#d8cba8"/><circle cx="280" cy="50" r="26" fill="#f3ead4"/>${skyline('#5d5340','#d8cba8')}</svg>`:''}${k==='jail'?'<span class="grade"></span>':k==='saved'?cdIcon('med'):''}</div></figure>`;
function cdPaper(g,G,cfg){cfg=cfg||G.cfg;const e=g.ev||{};let hl,sub,ph;const last=(g.lg||[]).filter(x=>x.t==='n').pop()||{};
 if(e.k){hl=`${esc(pname(G,e.k))} é encontrado sem vida`;sub=cfg.reveal?`A polícia confirma: era ${CD_R[g.P[e.k].r].t}.`:'A identidade da vítima segue um mistério.';ph=cdPhoto(e.k,G,'dead')}
 else if(e.sv){hl='Atentado frustrado!';sub='A Família atacou, mas o Doutor chegou a tempo.';ph=cdPhoto(null,G,'saved')}
 else{hl='Noite tranquila na cidade';sub='Ninguém se machucou. Até agora.';ph=cdPhoto(null,G,'calm')}
 return `<article class="paper" data-k="pp-${g.day}"><div class="mast">Diário da Noite<small>Nova York · Edição ${g.day} · 5 centavos</small></div><h2>${hl}</h2>${ph}<p>${sub}</p><div class="cols" aria-hidden="true"><i></i><i></i></div></article>`}
function cdVote(g,G,me){const al=cdAlive(g);const c={},who={};for(const id of al){const v=g.V[id];if(v){c[v]=(c[v]||0)+1;(who[v]=who[v]||[]).push(id)}}
 return `<section class="cd-act"><h3>Quem vai preso?</h3><p>${Object.keys(g.V).length} de ${al.length} votaram. Dá para mudar o voto até o fim.</p>${cdGrid(g,G,al.filter(id=>id!==me),g.V[me],'cd.vote',{},who)}
 <button class="btn ghost ${g.V[me]==='0'?'on':''}" data-a="cd.vote" data-v="0">Ninguém, pular a votação${who['0']?` (${who['0'].length})`:''}</button></section>`}
ACT['cd.vote']=v=>{Snd.tap();Net.send({k:'vote',t:v})};
function cdVerdView(g,G,cfg){cfg=cfg||G.cfg;const o=g.vr&&g.vr.o;return `<article class="paper" data-k="pv-${g.day}"><div class="mast">Edição Extra<small>Nova York · Dia ${g.day}</small></div>${o?`<h2>${esc(pname(G,o))} vai para a cadeia</h2>${cdPhoto(o,G,'jail')}<p>${cfg.reveal?`Era ${CD_R[g.P[o].r].t}.`:'O papel continua em segredo.'}${g.P[o].r==='cor'?' E era exatamente isso que ele queria!':''}</p>`:`<h2>Empate na votação</h2>${cdPhoto(null,G,'calm')}<p>Ninguém foi preso hoje.</p>`}</article>`}
function cdPublic(g,G){return `<ul class="cd-pub">${g.ord.map(id=>`<li class="${g.P[id].al?'':'dead'}" data-k="u-${esc(id)}">${av(id,pname(G,id),'lg')}<span>${esc(pname(G,id))}</span>${g.P[id].al?'':'<small>fora</small>'}</li>`).join('')}</ul>`}
function cdTable(g,G,ctl){const nt=id=>{const t=g.n[id];return t?esc(pname(G,t)):'—'};
 return `<div class="scroll"><table class="cd-t"><thead><tr><th>Jogador</th><th>Papel</th><th>${g.ph==='vote'?'Voto':'Noite'}</th>${ctl?'<th></th>':''}</tr></thead><tbody>${g.ord.map(id=>{const p=g.P[id];
  const col=g.ph==='vote'?(g.V[id]?(g.V[id]==='0'?'pular':esc(pname(G,g.V[id]))):'—'):g.ph==='night'?`${nt(id)}${g.rd[id]?' ✓':''}`:g.ph==='roles'?(p.ok?'pronto':'vendo…'):'';
  return `<tr class="${p.al?'':'dead'}"><td><span class="tdn">${av(id,pname(G,id),'sm')}${esc(pname(G,id))}</span></td><td><span class="rb r-${p.r}">${CD_R[p.r].n}</span></td><td>${col}</td>${ctl?`<td>${p.al?`<button class="mini" data-a="cd.kill" data-v="${esc(id)}">eliminar</button>`:`<button class="mini" data-a="cd.rev" data-v="${esc(id)}">reviver</button>`}</td>`:''}</tr>`}).join('')}</tbody></table></div>`}
ACT['cd.kill']=v=>Net.send({k:'kill',t:v});ACT['cd.rev']=v=>Net.send({k:'rev',t:v});
function cdAutoCtl(g,G,me){if(G.cfg.narr!=='auto'||me!==G.host||g.ph==='end')return '';return fold('hostctl','Controles do anfitrião',`<p class="muted">O jogo avança sozinho. Use só se alguém travar.</p><button class="btn ghost" data-a="cd.go">Forçar próxima fase</button>`)}
ACT['cd.go']=()=>Net.send({k:'go'});
const CD_SCRIPT={roles:'Todos estão vendo seus papéis no celular. Quando todos estiverem prontos, comece a noite.',
 night:'“A cidade dorme… Família, Detetive e Doutor: façam suas escolhas no celular.” Todo mundo mexe no celular, então ninguém se entrega.',
 dawn:'“A cidade acorda…” Leia a manchete do jornal em voz alta.',day:'Debate aberto. Controle o tempo e abra a votação quando quiser.',
 vote:'Votação aberta nos celulares. Encerre quando todos votarem.',verd:'Leia o veredito. Depois, a cidade dorme de novo.'};
function cdDeus(g,G){const al=cdAlive(g);const next={roles:'Começar a noite',night:'Amanhecer',dawn:'Abrir o debate',day:'Abrir a votação',vote:'Encerrar votação',verd:'Cair a noite'}[g.ph];
 let mid='';
 if(g.ph==='roles')mid=`<p class="lead">${g.ord.filter(id=>g.P[id].ok).length} de ${g.ord.length} prontos.</p>`;
 if(g.ph==='night'){const t=cdMafTarget(g);const med=cdOf(g,'med').find(id=>g.P[id].al);const det=cdOf(g,'det').find(id=>g.P[id].al);
  const sus={};for(const id of al)if(['cid','cor'].includes(g.P[id].r)&&g.n[id])sus[g.n[id]]=(sus[g.n[id]]||0)+1;
  const tg=al.filter(id=>g.P[id].r!=='maf');
  mid=`<div class="deus-n"><div><span class="rb r-maf">Família</span> ${cdOf(g,'maf').filter(id=>g.P[id].al).map(id=>`${esc(pname(G,id))} → ${g.n[id]?esc(pname(G,g.n[id])):'…'}`).join(' · ')}<p>Alvo: <b>${t?esc(pname(G,t)):'ninguém ainda'}</b>${g.mt?' (definido por você)':''}</p>
   ${fold('mtsel','Definir o alvo você mesmo',cdGrid(g,G,tg,g.mt,'cd.mt'))}</div>
   ${med?`<div><span class="rb r-med">Doutor</span> protege <b>${g.n[med]?esc(pname(G,g.n[med])):'…'}</b></div>`:''}
   ${det?`<div><span class="rb r-det">Detetive</span> investiga <b>${g.n[det]?esc(pname(G,g.n[det]))+' — '+(g.P[g.n[det]].r==='maf'?'é da Família':'inocente'):'…'}</b></div>`:''}
   ${Object.keys(sus).length?`<div><span class="rb r-cid">Suspeitas</span> ${Object.entries(sus).map(([k,v])=>`${esc(pname(G,k))} (${v})`).join(' · ')}</div>`:''}
   <p class="muted">${al.filter(id=>g.rd[id]).length} de ${al.length} já dormiram.</p></div>`}
 if(g.ph==='dawn')mid=cdPaper(g,G);
 if(g.ph==='day')mid=`<div class="deus-tm">${g.end?ring(g.end,(G.cfg.talk||120)*1000,'xl'):''}<div class="row"><button class="btn ghost" data-a="cd.time" data-v="30">+30 s</button><button class="btn ghost" data-a="cd.time" data-v="60">+1 min</button><button class="btn ghost" data-a="cd.stop">Zerar</button></div></div>`;
 if(g.ph==='vote')mid=`<p class="lead">${Object.keys(g.V).length} de ${al.length} votaram.</p>`;
 if(g.ph==='verd')mid=cdVerdView(g,G);
 if(g.ph==='end')return `<main class="cd">${cdHead(g)}${cdEnd(g,G)}${endBtns(G)}</main>`;
 return `<main class="cd deus">${cdHead(g)}<section class="deus-top"><div class="deus-hd"><span class="tag gold">${IC('eye')}Você é Deus</span>${sayBtn(CD_SAY[g.ph]||CD_SCRIPT[g.ph])}</div><p class="script">${CD_SCRIPT[g.ph]}</p>${mid}<button class="btn deco big" data-a="cd.go">${next}</button></section>${cdTable(g,G,true)}${cdLog(g,G)}</main>`}
ACT['cd.mt']=v=>Net.send({k:'mt',t:v});ACT['cd.time']=v=>Net.send({k:'add',s:+v});ACT['cd.stop']=()=>Net.send({k:'stop'});
function cdEnd(g,G){const w={maf:['A Família venceu','A cidade caiu nas mãos da Família.'],cid:['A cidade venceu','Toda a Família está atrás das grades.'],cor:['O Lunático venceu','A cidade prendeu exatamente quem queria ser preso.']}[g.win]||['Fim de jogo',''];
 const won=id=>g.win==='cor'?g.P[id].r==='cor':g.win==='maf'?g.P[id].r==='maf':g.win==='cid'?!['maf','cor'].includes(g.P[id].r):false;
 return `${winHead(w[0],w[1],g.win?`<span class="cd-win">${cdIcon(g.win==='cid'?'det':g.win)}</span>`:'')}<ul class="cd-cast">${g.ord.slice().sort((a,b)=>won(b)-won(a)).map(id=>`<li class="${g.P[id].al?'':'dead'} ${won(id)?'won':''}">${cdIcon(g.P[id].r)}<span>${av(id,pname(G,id),'sm')}${esc(pname(G,id))}</span><small>${CD_R[g.P[id].r].n}${g.P[id].al?'':' · fora'}</small></li>`).join('')}</ul>${cdLog(g,G)}`}

/* ---- Cidade Dorme num celular só: o narrador conduz ---- */
function cdLG(L){return{players:L.names.map((n,i)=>({id:'p'+i,n}))}}
function cdLocal(L){const G=cdLG(L),g=L.g;
 if(L.ph==='setup')return `<main class="cd setup">${cover('cidade','Uma pessoa narra e fica com o celular. As outras jogam.')}
  ${nameBox('cdn','cd.addn','cd.deln',L.names)}
  ${row('Família',seg('maf',[[0,'Automático'],[1,'1'],[2,'2'],[3,'3']],L.cfg.maf))}${row('Papéis especiais',seg('det',[[1,'Com Detetive'],[0,'Sem']],L.cfg.det)+seg('med',[[1,'Com Doutor'],[0,'Sem']],L.cfg.med)+seg('cor',[[0,'Sem Lunático'],[1,'Com Lunático']],L.cfg.cor))}
  ${row('Ao ser eliminado',seg('reveal',[[1,'Revela o papel'],[0,'Em segredo']],L.cfg.reveal))}${row('Debate',seg('talk',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']],L.cfg.talk))}
  <button class="btn deco big" data-a="cd.lstart" ${L.names.length>=4?'':'disabled'}>Distribuir papéis</button>${L.names.length<4?'<p class="muted c">Mínimo de 4 jogadores.</p>':''}</main>`;
 const hdr=cdHead(g);
 if(L.ph==='reveal'){const id=g.ord[L.i];const p=g.P[id];
  if(!L.peek)return `<main class="cd">${hdr}<section class="pass"><p>Passe o celular para</p>${av(id,pname(G,id),'xxl')}<h2>${esc(pname(G,id))}</h2><button class="btn deco big" data-a="cd.peek">Sou eu. Ver meu papel</button></section><p class="muted c">${L.i+1} de ${g.ord.length}</p></main>`;
  return `<main class="cd">${hdr}<div class="cd-card up"><span class="sun"></span>${cdIcon(p.r)}<span class="cd-rt">${CD_R[p.r].t}</span><span class="cd-rd">${CD_R[p.r].d}</span></div><button class="btn deco big" data-a="cd.hide">Esconder e passar</button></main>`}
 if(L.ph==='night'){const st=L.steps[L.st];const al=cdAlive(g);
  const alive=r=>cdOf(g,r).some(id=>g.P[id].al);let body='';
  const hd=L.steps.includes('det'),hm=L.steps.includes('med');
  const SAYL={sleep:'A cidade dorme. Todos fecham os olhos.',maf:'Família, acordem. Apontem quem vai morrer esta noite.',det:'Família, durmam. Detetive, acorde. Aponte quem você quer investigar.',med:(hd?'Detetive, durma.':'Família, durmam.')+' Doutor, acorde. Aponte quem você quer proteger.',wake:(hm?'Doutor, durma.':hd?'Detetive, durma.':'Família, durmam.')+' A cidade acorda!'};
  if(st==='sleep')body=`<p class="script big">“A cidade dorme. Todos fecham os olhos.”</p>`;
  if(st==='maf')body=`<p class="script big">“Família, acordem. Apontem quem vai morrer esta noite.”</p>${alive('maf')?cdGrid(g,G,al.filter(id=>g.P[id].r!=='maf'),L.mt,'cd.lpick'):''}<p class="script">Depois: “Família, durmam.”</p>`;
  if(st==='det'){const r=L.dt&&g.P[L.dt];body=`<p class="script big">“Detetive, acorde. Aponte quem você quer investigar.”</p>${alive('det')?cdGrid(g,G,al.filter(id=>g.P[id].r!=='det'),L.dt,'cd.lpick')+(r?`<div class="verdict ${r.r==='maf'?'bad':''}">${av(L.dt,pname(G,L.dt),'xl')}<p>${esc(pname(G,L.dt))} <b>${r.r==='maf'?'é da Família':'é inocente'}</b></p></div><p class="muted c">Faça o sinal combinado para o Detetive: polegar para cima se for da Família.</p>`:''):'<p class="muted">O Detetive já saiu do jogo. Chame mesmo assim e espere alguns segundos, para ninguém perceber.</p>'}<p class="script">Depois: “Detetive, durma.”</p>`}
  if(st==='med'){const dis={};if(g.lastMed&&g.P[g.lastMed].al)dis[g.lastMed]='ontem';body=`<p class="script big">“Doutor, acorde. Aponte quem você quer proteger.”</p>${alive('med')?cdGrid(g,G,al,L.md,'cd.lpick',dis):'<p class="muted">O Doutor já saiu do jogo. Chame mesmo assim e espere alguns segundos.</p>'}<p class="script">Depois: “Doutor, durma.”</p>`}
  if(st==='wake')body=`<p class="script big">“A cidade acorda!”</p>`;
  return `<main class="cd deus">${hdr}<div class="deus-hd"><span class="tag gold">${IC('eye')}Narrador</span>${sayBtn(SAYL[st])}</div>${body}<button class="btn deco big" data-a="cd.lnext">${st==='wake'?'Ver o jornal':'Próximo'}</button>${cdTable(g,G,false)}</main>`}
 if(L.ph==='dawn')return `<main class="cd">${hdr}<div class="deus-hd"><span></span>${sayBtn(cdPaperText(g,G,L.cfg))}</div>${cdPaper(g,G,L.cfg)}<button class="btn deco big" data-a="cd.lday">Abrir o debate</button></main>`;
 if(L.ph==='day')return `<main class="cd">${hdr}<section class="cd-day">${ring(g.end,L.cfg.talk*1000,'xl')}<p>Quem é da Família? Defendam-se, acusem, desconfiem.</p><div class="row"><button class="btn ghost" data-a="cd.ladd">+30 s</button></div></section><button class="btn deco big" data-a="cd.lvote">Ir para a votação</button>${cdPublic(g,G)}</main>`;
 if(L.ph==='vote')return `<main class="cd">${hdr}<section class="cd-act"><h3>Contem os votos na mão</h3><p>Toque em quem a cidade decidiu prender.</p>${cdGrid(g,G,cdAlive(g),null,'cd.lout')}<button class="btn ghost" data-a="cd.lout" data-v="0">Empate: ninguém vai preso</button></section></main>`;
 if(L.ph==='verd')return `<main class="cd">${hdr}${cdVerdView(g,G,L.cfg)}<button class="btn deco big" data-a="cd.lnight">${g.win||cdWin(g)?'Ver o resultado':'Cair a noite'}</button></main>`;
 if(L.ph==='end')return `<main class="cd">${hdr}${cdEnd(g,G)}${lEnd('cd.lagain')}</main>`;
 return ''}
ACT['cd.addn']=()=>addName('cdn','cdNames');
ACT['cd.deln']=v=>{S.L.names.splice(+v,1);LS.set('cdNames',S.L.names);App.render()};
ACT['cd.lstart']=()=>{const L=S.L;const ids=shuffle(L.names.map((n,i)=>'p'+i));L.g={ph:'roles',night:0,day:0,P:cdAssign(ids,L.cfg),ord:ids,n:{},rd:{},dr:{},V:{},mt:null,lastMed:null,ev:null,vr:null,end:0,win:null};L.ph='reveal';L.i=0;L.peek=0;App.render()};
ACT['cd.peek']=()=>{S.L.peek=1;App.render()};
ACT['cd.hide']=()=>{const L=S.L;L.peek=0;L.i++;if(L.i>=L.g.ord.length)cdLNight(L);App.render()};
function cdLNight(L){const g=L.g;cdNight(g);L.ph='night';L.steps=['sleep','maf'];if(L.cfg.det&&cdOf(g,'det').length)L.steps.push('det');if(L.cfg.med&&cdOf(g,'med').length)L.steps.push('med');L.steps.push('wake');L.st=0;L.mt=L.dt=L.md=null;Snd.night()}
ACT['cd.lpick']=v=>{const L=S.L,st=L.steps[L.st];if(st==='maf')L.mt=v;if(st==='det')L.dt=v;if(st==='md'||st==='med')L.md=v;Snd.tap();App.render()};
ACT['cd.lnext']=()=>{const L=S.L,g=L.g,st=L.steps[L.st];
 if(st==='maf'&&cdOf(g,'maf').some(id=>g.P[id].al)&&!L.mt)return toast('Escolha a vítima da Família.');
 if(st==='wake'){Snd.morning();g.mt=L.mt;const med=cdOf(g,'med').find(id=>g.P[id].al);if(med)g.n[med]=L.md;cdResolve(g);g.ph='dawn';L.ph='dawn';App.render();return}
 L.st++;App.render()};
ACT['cd.lday']=()=>{const L=S.L;if(cdCheck(L.g)){L.ph='end';return App.render()}L.ph='day';L.dayDone=0;L.g.ph='day';L.g.end=Date.now()+L.cfg.talk*1000;App.render()};
ACT['cd.ladd']=()=>{S.L.g.end=Math.max(Date.now(),S.L.g.end)+30000;App.render()};
ACT['cd.lvote']=()=>{S.L.ph='vote';S.L.g.ph='vote';App.render()};
ACT['cd.lout']=v=>{const L=S.L,g=L.g;let o=v==='0'?null:v;if(o){g.P[o].al=0;if(g.P[o].r==='cor')g.win='cor'}g.vr={o};(g.lg=g.lg||[]).push({t:'v',d:g.day,o:o||0});L.ph='verd';g.ph='verd';Snd.gavel();App.render()};
ACT['cd.lnight']=()=>{const L=S.L;if(cdCheck(L.g)){L.ph='end';return App.render()}cdLNight(L);App.render()};
ACT['cd.lagain']=()=>{S.L.g=null;ACT['cd.lstart']()};

const CD_SAY={roles:'Olhem seus papéis no celular, sem deixar ninguém ver.',night:'A cidade dorme. Família, Detetive e Doutor: façam suas escolhas no celular. Todos mexam no celular.',dawn:'A cidade acorda.',day:'Debate aberto. Quem é da Família?',vote:'Hora de votar. Quem vai para a cadeia?',verd:'A cidade decidiu.'};
function cdPaperText(g,G,cfg){const e=g.ev||{};if(e.k)return `A cidade acorda. ${pname(G,e.k)} foi encontrado sem vida.`+(cfg.reveal?` Era ${CD_R[g.P[e.k].r].t}.`:'');if(e.sv)return 'A cidade acorda. A Família atacou, mas o Doutor chegou a tempo. Ninguém morreu.';return 'A cidade acorda. Foi uma noite tranquila.'}
function cdLog(g,G){const lg=g.lg||[];if(!lg.length)return '';return fold('cd-log'+(g.ph==='end'?' e':''),'Diário da partida',`<ol>${lg.map(e=>e.t==='n'?`<li><b>Noite ${e.d}</b> — ${e.k?`${esc(pname(G,e.k))} foi morto pela Família`:e.sv?`a Família atacou ${esc(pname(G,e.a))}, mas o Doutor salvou`:'ninguém foi atacado'}.</li>`:`<li><b>Dia ${e.d}</b> — ${e.o?`${esc(pname(G,e.o))} foi preso (${CD_R[g.P[e.o].r].n})`:'empate, ninguém foi preso'}.</li>`).join('')}</ol>`,g.ph==='end')}


/* ===================== NÃO PODE ===================== */
const NP_CATOPTS=Object.entries(NP_CATS).map(([k,o])=>[k,o.n]);
function npDeck(cfg){const cats=cfg.cats&&cfg.cats.length?cfg.cats:Object.keys(NP_CATS);const idx=[];NP_CARDS.forEach((c,i)=>{if(cats.includes(c.c)&&(!cfg.dif||c.d===cfg.dif))idx.push(i)});return fresh('np',idx.length?idx:NP_CARDS.map((c,i)=>i))}
function npDraw(g){if(g.di>=g.deck.length){g.deck=shuffle(g.deck);g.di=0}g.card=g.deck[g.di++];g.cid++;used('np',g.card)}
const npTeam=g=>g.turn%2;
const npGiver=g=>{const T=g.T[npTeam(g)];return T.ids.length?T.ids[T.gi%T.ids.length]:null};
function npInit(ids,cfg,names){const T=[{n:names?names[0]:'Laranja',ids:[],sc:0,gi:0},{n:names?names[1]:'Azul',ids:[],sc:0,gi:0}];shuffle(ids).forEach((id,i)=>T[i%2].ids.push(id));
 return{ph:'ready',T,turn:0,tot:(cfg.rounds||3)*2,deck:npDeck(cfg),di:0,card:null,cid:0,res:[],end:0,sk:0}}
function npAct(g,a,role,cfg,now){
 if(a.k==='start'&&g.ph==='ready'&&role.giver){g.ph='play';g.end=now+(cfg.time||60)*1000;g.res=[];g.sk=0;npDraw(g);return}
 if(g.ph==='play'&&a.c===g.cid&&now<g.end+800){const c=NP_CARDS[g.card];
  if(a.k==='hit'&&role.giver){g.T[npTeam(g)].sc++;g.res.push([g.card,1]);npDraw(g)}
  else if(a.k==='skip'&&role.giver){if(cfg.skips>=0&&g.sk>=cfg.skips)return;g.sk++;g.res.push([g.card,0]);npDraw(g)}
  else if(a.k==='tabu'&&(role.rival||role.giver||role.host)){g.T[1-npTeam(g)].sc++;g.res.push([g.card,-1]);g.tb=Date.now();npDraw(g)}
  return}
 if(a.k==='endturn'&&g.ph==='play'&&(role.host||role.giver)){g.end=now;g.ph='sum';return}
 if(a.k==='pula'&&g.ph==='ready'&&role.host){g.T[npTeam(g)].gi++;return}
 if(a.k==='shuf'&&g.ph==='ready'&&g.turn===0&&role.host){const ids=shuffle(g.T[0].ids.concat(g.T[1].ids));g.T[0].ids=[];g.T[1].ids=[];ids.forEach((id,i)=>g.T[i%2].ids.push(id));return}
 if(a.k==='next'&&g.ph==='sum'&&(role.host||role.giver)){g.T[npTeam(g)].gi++;g.turn++;g.ph=g.turn>=g.tot?'end':'ready';g.card=null}}
const NP_COL=['Laranja','Azul'];
function npScore(g,G,cfg){const t=(cfg&&cfg.time||60)*1000,side=(T,i)=>`<div class="np-t t${i} ${npTeam(g)===i&&g.ph!=='end'?'act':''}"><span>${esc(T.n)}</span><b data-k="s${T.sc}">${T.sc}</b>${G&&T.ids.length?`<small aria-label="${T.ids.map(id=>esc(pname(G,id))).join(', ')}">${T.ids.slice(0,6).map(id=>av(id,pname(G,id),'xs')).join('')}${T.ids.length>6?`<i>+${T.ids.length-6}</i>`:''}</small>`:''}</div>`;
 return `<div class="np-score">${side(g.T[0],0)}<div class="np-mid">${g.ph==='play'?ring(g.end,t):`<span class="np-vez"><small>Vez</small>${Math.min(g.turn+1,g.tot)}<small>de ${g.tot}</small></span>`}</div>${side(g.T[1],1)}</div>`}
function npCard(g){const c=NP_CARDS[g.card];if(!c)return '';return `<div class="np-card deal" data-k="c${g.cid}"><header>${catIcon(c.c)}<span>${NP_CATS[c.c].n}</span><i class="pips" aria-label="Dificuldade ${c.d} de 3">${[1,2,3].map(n=>`<u class="${n<=c.d?'on':''}"></u>`).join('')}</i></header><h2 class="${c.w.length>14?'long':''}">${esc(c.w)}</h2><p class="np-no">${IC('ban')}Não pode falar</p><ul>${c.f.map(w=>`<li>${IC('x')}<span>${esc(w)}</span></li>`).join('')}</ul></div>`}
const npMouth=t=>`<svg class="np-mouth t${t}" viewBox="0 0 220 150" aria-hidden="true"><path d="M118 48L196 14v122l-78-34z" fill="var(--tc)"/><path d="M196 14c10 16 14 38 14 61s-4 45-14 61z" fill="#fff" opacity=".85"/><rect x="88" y="50" width="34" height="50" rx="8" fill="#fff4ea"/><path d="M96 100l6 34h18l-6-34z" fill="#fff4ea"/><g stroke="var(--tc)" stroke-width="7" stroke-linecap="round" class="waves"><path d="M70 75H34"/><path d="M72 52L42 34"/><path d="M72 98l-30 18"/></g></svg>`;
function npSum(g){return `<ul class="np-res">${g.res.map(([i,r])=>`<li class="r${r}">${catIcon(NP_CARDS[i].c)}<span>${esc(NP_CARDS[i].w)}</span><b>${IC(r===1?'check':r===-1?'ban':'skip')}${r===1?'acertou':r===-1?'proibida':'pulou'}</b></li>`).join('')||'<li>Nenhuma carta nesta vez.</li>'}</ul>`}
function npEnd(g){const [a,b]=g.T;return a.sc===b.sc?winHead('Empate!',`${a.sc} a ${b.sc}. Ninguém leva essa.`):winHead(`Time ${esc((a.sc>b.sc?a:b).n)} venceu!`,`${Math.max(a.sc,b.sc)} a ${Math.min(a.sc,b.sc)}`)}

GAMES.naopode={name:'Não Pode',line:'Faça seu time adivinhar sem falar as palavras proibidas.',ppl:'4 ou mais, em dois times',
 localHint:'Passa entre quem dá a dica',onlineHint:'O time rival fiscaliza pelo celular',
 rules:'Quem dá a dica vê a palavra e as 5 proibidas. O time rival vê a mesma carta e aperta PROIBIDA se escapar alguma. Acerto é ponto do time; proibida é ponto do rival.',
 key:g=>'',
 cfg0:()=>({time:60,rounds:3,cats:[],dif:0,skips:-1}),
 cfgUI(c,on){return row('Tempo por vez',seg('time',[[30,'30 s'],[60,'1 min'],[90,'1:30'],[120,'2 min']],c.time,on))+row('Vezes por time',seg('rounds',[[2,'2'],[3,'3'],[4,'4'],[6,'6']],c.rounds,on))+
  row('Dificuldade',seg('dif',[[0,'Todas'],[1,'Fácil'],[2,'Média'],[3,'Difícil']],c.dif,on))+row('Pular carta',seg('skips',[[-1,'À vontade'],[3,'Até 3'],[1,'Só 1'],[0,'Não pode']],c.skips,on))+
  row('Categorias <small>(nenhuma marcada = todas)</small>',chips('cats',NP_CATOPTS,c.cats,on))},
 canStart(G){return G.players.length>=4?true:`Precisa de pelo menos 4 pessoas para formar dois times (agora: ${G.players.length}).`},
 init(G){return npInit(G.players.map(p=>p.id),G.cfg)},
 role(g,pid,G){const t=g.T.findIndex(T=>T.ids.includes(pid));return{giver:pid===npGiver(g),team:t,rival:t>=0&&t!==npTeam(g),mate:t===npTeam(g)&&pid!==npGiver(g),host:pid===G.host}},
 act(g,pid,a,G){npAct(g,a,this.role(g,pid,G),G.cfg,Date.now())},
 tick(g,now){if(g.ph==='play'&&now>=g.end){g.ph='sum';return true}return false},
 view(g,G,me){const r=this.role(g,me,G),gv=npGiver(g),T=g.T[npTeam(g)],R=g.T[1-npTeam(g)];let b='';
  const tm=npTeam(g);
  if(g.ph==='ready')b=r.giver?`<section class="np-call t${tm}">${npMouth(tm)}<p>Sua vez de dar as dicas</p><h2>Time ${esc(T.n)}</h2><p class="muted">O time ${esc(R.n)} vai ver a carta e fiscalizar.</p><button class="btn huge" data-a="np.start">${IC('play')}Começar</button></section>`
   :`<section class="np-call t${tm}">${av(gv,pname(G,gv),'xxl')}<p>Quem dá as dicas agora</p><h2>${esc(pname(G,gv))}</h2><p class="tag">${r.mate?'Você adivinha':r.rival?`${IC('eye')}Você fiscaliza as proibidas`:'Você assiste'}</p></section>`;
  if(g.ph==='ready'&&r.host&&!r.giver&&T.ids.length>1)b+=`<button class="btn ghost small" data-a="np.pula">${IC('skip')}Passar para outra pessoa do time</button>`;
  if(g.ph==='ready'&&g.turn===0&&r.host)b+=`<button class="btn ghost small" data-a="np.shuf">${IC('shuf')}Sortear os times de novo</button>`;
  if(g.ph==='play'){const hits=g.res.filter(x=>x[1]===1).length;
   if(r.giver)b=`${npCard(g)}<div class="np-btns"><button class="btn ok huge" data-a="np.hit">${IC('check')}Acertou</button><button class="btn ghost" data-a="np.skip" ${G.cfg.skips>=0&&g.sk>=G.cfg.skips?'disabled':''}>${IC('skip')}Pular</button></div>`;
   else if(r.rival)b=`<p class="np-role">${IC('eye')}Falou uma proibida? Aperte.</p>${npCard(g)}<button class="btn buzz" data-a="np.tabu">PROIBIDA!</button>`;
   else b=`<section class="np-call t${tm}">${av(gv,pname(G,gv),'xxl')}<p>${esc(pname(G,gv))} está dando a dica</p><h2>${r.mate?'Adivinhe!':'Assistindo'}</h2><p class="np-big" data-k="h${hits}">${hits}</p><p>acerto${hits===1?'':'s'} nesta vez</p></section>`;
   if(r.host&&!r.giver)b+=`<button class="btn ghost small" data-a="np.endturn">Encerrar esta vez</button>`}
  if(g.ph==='sum')b=`<section class="np-call t${npTeam(g)} fim"><p>Fim da vez</p><h2>Time ${esc(T.n)}</h2></section>${npSum(g)}${(r.giver||r.host)?`<button class="btn huge" data-a="np.next">${g.turn+1>=g.tot?'Ver resultado':'Próxima vez'}</button>`:''}`;
  if(g.ph==='end')b=npEnd(g)+endBtns(G);
  return `<main class="np">${npScore(g,G,G.cfg)}${b}</main>`},
 onState(G){const g=G.g;if(g.tb&&g.tb!==this._tb){this._tb=g.tb;Snd.bad();vib(300);fx('PROIBIDA!','bad')}const h=g.turn+':'+g.res.filter(x=>x[1]===1).length;if(h!==this._h){if(this._h&&g.ph==='play'&&+h.split(':')[1]>0){Snd.ok();fx('+1','ok',700)}this._h=h}if(g.ph==='play'&&this._p==='ready')Snd.whistle();this._p=g.ph},
 lnew:()=>({ph:'setup',cfg:{time:60,rounds:3,cats:[],dif:0,skips:-1},names:['Laranja','Azul'],g:null}),
 lview(L){if(L.ph==='setup')return `<main class="np setup">${cover('naopode','Dois times. Quem dá a dica segura o celular e um rival fica de olho na carta.')}
   <div class="two"><label>Time 1<input id="npa" data-inp="npa" maxlength="14" value="${esc(S.show.inp_npa??L.names[0])}"></label><label>Time 2<input id="npb" data-inp="npb" maxlength="14" value="${esc(S.show.inp_npb??L.names[1])}"></label></div>
   ${this.cfgUI(L.cfg,true)}<button class="btn huge" data-a="np.lgo">Começar</button></main>`;
  const g=L.g,T=g.T[npTeam(g)];let b='';
  if(g.ph==='ready')b=`<section class="np-call t${npTeam(g)}">${npMouth(npTeam(g))}<p>Vez do time</p><h2>${esc(T.n)}</h2><p>Entregue o celular para quem vai dar a dica.</p><button class="btn huge" data-a="np.lstart">${IC('play')}Começar</button></section>`;
  if(g.ph==='play')b=`${npCard(g)}<div class="np-btns three"><button class="btn ok huge" data-a="np.lhit">${IC('check')}Acertou</button><button class="btn buzz" data-a="np.ltabu">${IC('ban')}Proibida</button><button class="btn ghost" data-a="np.lskip" ${L.cfg.skips>=0&&g.sk>=L.cfg.skips?'disabled':''}>${IC('skip')}Pular</button></div>`;
  if(g.ph==='sum')b=`<section class="np-call t${npTeam(g)} fim"><p>Fim da vez</p><h2>${esc(T.n)}</h2></section>${npSum(g)}<button class="btn huge" data-a="np.lnext">${g.turn+1>=g.tot?'Ver resultado':'Próxima vez'}</button>`;
  if(g.ph==='end')b=npEnd(g)+`${lEnd('np.lgo')}`;
  return `<main class="np">${npScore(g,null,L.cfg)}${b}</main>`},
 ltick(now){const g=S.L&&S.L.g;if(g&&g.ph==='play'&&now>=g.end){g.ph='sum';App.render()}}};
const npSend=k=>()=>{const g=Net.G&&Net.G.g;if(!g)return;if(k==='tabu'){vib(200)}else Snd.tap();Net.send({k,c:g.cid})};
ACT['np.start']=npSend('start');ACT['np.hit']=npSend('hit');ACT['np.skip']=npSend('skip');ACT['np.tabu']=npSend('tabu');ACT['np.next']=npSend('next');ACT['np.endturn']=npSend('endturn');
const LR={giver:1,host:1};
ACT['np.lgo']=()=>{const L=S.L;const n=[clean(S.show.inp_npa??L.names[0],14)||'Time 1',clean(S.show.inp_npb??L.names[1],14)||'Time 2'];L.names=n;L.g=npInit(['a','b'],L.cfg,n);L.g.T.forEach(t=>t.ids=[]);L.ph='game';App.render()};
ACT['np.lstart']=()=>{Snd.whistle();npAct(S.L.g,{k:'start'},LR,S.L.cfg,Date.now());App.render()};
ACT['np.lhit']=()=>{Snd.ok();fx('+1','ok',600);const g=S.L.g;npAct(g,{k:'hit',c:g.cid},LR,S.L.cfg,Date.now());App.render()};
ACT['np.ltabu']=()=>{Snd.bad();vib(250);fx('PROIBIDA!','bad',800);const g=S.L.g;npAct(g,{k:'tabu',c:g.cid},LR,S.L.cfg,Date.now());App.render()};
ACT['np.lskip']=()=>{const g=S.L.g;npAct(g,{k:'skip',c:g.cid},LR,S.L.cfg,Date.now());App.render()};
ACT['np.lnext']=()=>{npAct(S.L.g,{k:'next'},LR,S.L.cfg,Date.now());App.render()};

ACT['np.shuf']=()=>Net.send({k:'shuf'});ACT['np.pula']=()=>Net.send({k:'pula'});


/* ===================== QUEM SOU EU? ===================== */
const QS_OPTS=Object.entries(QS_CATS).map(([k,o])=>[k,o.n]);
const qsName=c=>String(c).split('|')[0];
function qsMatch(guess,card){const g=norm(guess);if(!g)return false;return String(card).split('|').some(a=>{const n=norm(a);if(g===n)return true;const tol=n.length>=10?2:n.length>=5?1:0;return lev(g,n)<=tol})}
function qsPool(cats){const c=cats&&cats.length?cats:['famosos','personagens'];return fresh('qs',[...new Set([].concat(...c.map(k=>(QS_CATS[k]||{c:[]}).c)))])}
const qsCat=card=>{for(const[k,o]of Object.entries(QS_CATS))if(o.c.includes(card))return o.n;return ''};
const qsKey=card=>{for(const[k,o]of Object.entries(QS_CATS))if(o.c.includes(card))return k;return 'objetos'};
const postit=(t,cls='')=>{const n=String(t).length;return `<span class="pi ${cls} ${n>16?'l3':n>9?'l2':n>5?'l1':''}">${esc(t)}</span>`};
const qsHead=(id,n,t,cls='')=>`<span class="qh ${cls}">${av(id,n,'')}${postit(t)}</span>`;
function qsNext(g,now,tt){const n=g.ord.length;for(let i=1;i<=n;i++){const j=(g.ti+i)%n;if(g.done[g.ord[j]]==null){g.ti=j;g.tend=tt?now+tt*1000:0;return}}g.ph='end'}
GAMES.quem={name:'Quem Sou Eu?',line:'Todo mundo sabe quem você é. Menos você.',ppl:'2 a 12 jogadores',
 localHint:'Celular na testa, a turma dá as dicas',onlineHint:'Cada um vê as cartas dos outros',
 rules:'Cada um recebe uma identidade secreta. O seu celular mostra a carta de todo mundo, menos a sua. Na sua vez, faça perguntas de sim ou não e tente acertar quem você é.',
 cfg0:()=>({cats:['famosos','personagens'],tt:0}),
 cfgUI(c,on){return row('Categorias',chips('cats',QS_OPTS,c.cats,on))+row('Tempo por vez',seg('tt',[[0,'Sem limite'],[45,'45 s'],[60,'1 min'],[90,'1:30']],c.tt,on))},
 canStart(G){return G.players.length>=2?true:'Precisa de pelo menos 2 pessoas.'},
 init(G){const ids=shuffle(G.players.map(p=>p.id));const pool=qsPool(G.cfg.cats);const C={};ids.forEach((id,i)=>{C[id]=pool[i%pool.length];used('qs',C[id])});
  return{ph:'play',ord:ids,C,ti:0,done:{},pl:0,tend:G.cfg.tt?Date.now()+G.cfg.tt*1000:0,last:null,tr:{},hn:{}}},
 act(g,pid,a,G){const now=Date.now(),cur=g.ord[g.ti];if(g.ph!=='play')return;
  if(a.k==='guess'&&pid===cur&&g.done[pid]==null){const s=clean(a.s,40);if(!s)return;g.tr[pid]=(g.tr[pid]||0)+1;const ok=qsMatch(s,g.C[pid]);g.last={id:pid,s,ok:ok?1:0,at:now};if(ok)g.done[pid]=++g.pl;qsNext(g,now,G.cfg.tt)}
  else if(a.k==='pass'&&(pid===cur||pid===G.host))qsNext(g,now,G.cfg.tt);
  else if(a.k==='conf'&&g.last&&!g.last.ok&&g.last.id===a.id&&pid!==a.id&&g.done[a.id]==null){g.last.ok=1;g.done[a.id]=++g.pl;if(g.ord[g.ti]===a.id)qsNext(g,now,G.cfg.tt);if(g.ord.every(id=>g.done[id]!=null))g.ph='end'}
  else if(a.k==='quit'&&g.done[pid]==null){g.done[pid]=0;if(pid===cur)qsNext(g,now,G.cfg.tt);else if(g.ord.every(id=>g.done[id]!=null))g.ph='end'}
  else if(a.k==='endg'&&pid===G.host)g.ph='end';
  else if(a.k==='hint'&&g.ord.includes(pid)&&g.done[pid]==null){g.hn=g.hn||{};g.hn[pid]=1}},
 tick(g,now,G){if(g.ph==='play'&&g.tend&&now>=g.tend){qsNext(g,now,G.cfg.tt);return true}return false},
 view(g,G,me){const cur=g.ord[g.ti];const mine=me===cur&&g.ph==='play';
  const st=id=>g.done[id]==null?'':g.done[id]===0?'<em class="qs-st">desistiu</em>':`<em class="qs-st ok">${g.done[id]}º a acertar</em>`;
  if(g.ph==='end'){const rk=g.ord.slice().sort((a,b)=>(g.done[a]||99)-(g.done[b]||99));
   const first=rk.find(id=>g.done[id]>0);return `<main class="qs">${winHead(first?`${esc(pname(G,first))} acertou primeiro!`:'Fim de jogo','Veja quem era quem.',first?`<span class="qs-win">${qsHead(first,pname(G,first),qsName(g.C[first]))}</span>`:'')}<ul class="qs-wall">${rk.map(id=>`<li class="${g.done[id]>0?'ok':''}">${qsHead(id,pname(G,id),qsName(g.C[id]))}<b>${esc(pname(G,id))}</b><small>${g.done[id]>0?`${g.done[id]}º lugar`:'não descobriu'} · ${g.tr[id]||0} chute${(g.tr[id]||0)===1?'':'s'}</small></li>`).join('')}</ul>${endBtns(G)}</main>`}
  let top='';const hint=g.hn&&g.hn[me]?`<p class="hintbox">${catIcon(qsKey(g.C[me]))}<span>Dica: sua carta é da categoria <b>${esc(qsCat(g.C[me]))}</b>.</span></p>`:'';
  if(g.ord.includes(me)&&g.done[me]!=null)top=`<section class="qs-me done" data-k="t-done">${qsHead(me,pname(G,me),qsName(g.C[me]),'big')}<h2>${g.done[me]?`${g.done[me]}º a descobrir!`:'Você desistiu'}</h2><p>${mine?'':`Agora ajude: é a vez de <b>${esc(pname(G,cur))}</b>.`}</p></section>`;
  else if(mine)top=`<section class="qs-me turn" data-k="t-me">${qsHead(me,pname(G,me),'?','big')}<h2>Sua vez. Quem é você?</h2><p>Faça perguntas de sim ou não. Quando tiver um palpite, chute.</p>${g.tend?ring(g.tend,G.cfg.tt*1000):''}
   <div class="addrow"><input id="qsg" data-inp="qsg" data-enter="qs.guess" maxlength="40" placeholder="Eu sou…" aria-label="Seu palpite" enterkeyhint="send" value="${esc(S.show.inp_qsg||'')}" autocomplete="off"><button class="btn" data-a="qs.guess">Chutar</button></div>
   <div class="row"><button class="btn ghost small" data-a="qs.pass">${IC('skip')}Passar a vez</button>${hint?'':`<button class="btn ghost small" data-a="qs.hint">${IC('bulb')}Pedir dica</button>`}<button class="btn ghost small" data-a="qs.quit">Desistir</button></div>${hint}</section>`;
  else top=`<section class="qs-turn" data-k="t-${esc(cur)}"><p>Vez de <b>${esc(pname(G,cur))}</b>. Responda só sim ou não:</p>${qsHead(cur,pname(G,cur),qsName(g.C[cur]),'big')}${g.tend?ring(g.tend,G.cfg.tt*1000):''}${me===G.host?`<button class="btn ghost small" data-a="qs.pass">${IC('skip')}Passar a vez dele</button>`:''}${hint}</section>`;
  let last='';if(g.last){const L=g.last;last=`<p class="qs-last ${L.ok?'ok':'no'}" data-k="l-${L.at}">${av(L.id,pname(G,L.id),'sm')}<span><b>${esc(pname(G,L.id))}</b> chutou “${esc(L.s)}” e ${L.ok?'acertou!':'errou.'}</span>${!L.ok&&L.id!==me&&g.done[L.id]==null?`<button class="mini" data-a="qs.conf" data-v="${esc(L.id)}">Vale, acertou!</button>`:''}</p>`}
  return `<main class="qs">${top}${last}<ul class="qs-wall">${g.ord.map(id=>{const hid=id===me&&g.done[me]==null;return `<li class="${id===cur?'cur':''} ${g.done[id]>0?'ok':''}" data-k="w-${esc(id)}">${qsHead(id,pname(G,id),hid?'?':qsName(g.C[id]))}<b>${esc(pname(G,id))}${id===me?' (você)':''}</b>${g.done[id]==null?'':`<small>${g.done[id]===0?'desistiu':g.done[id]+'º a acertar'}</small>`}</li>`}).join('')}</ul>
   ${fold('qs-notes','Minhas anotações',`<textarea id="qsn" data-inp="qsn" rows="4" aria-label="Minhas anotações" placeholder="É homem, é brasileiro, não é ator…">${esc(S.show.inp_qsn||'')}</textarea>`)}
   ${me===G.host?`<button class="btn ghost small" data-a="qs.endg">Encerrar partida</button>`:''}</main>`},
 onState(G){const L=G.g.last;if(L&&L.at!==this._la){this._la=L.at;if(L.ok){Snd.goal();fx('Acertou!','ok')}else{Snd.bad();fx('Errou!','bad',700)}}},
 key:g=>'',
 lnew:()=>({ph:'setup',cfg:{cats:['famosos','personagens'],time:60,ctl:'toque'},names:LS.get('qsNames',[]),pi:0,sc:{},deck:[],i:0,res:[],end:0}),
 lresume(L){if(L.ph==='count'||L.ph==='play'){L.ph='ready'}},
 lview(L){if(L.ph==='setup')return `<main class="qs setup">${cover('quem','Celular na testa, tela para a turma. Eles dão as dicas, você adivinha.')}
   ${nameBox('qsp','qs.addp','qs.delp',L.names,'Nome do jogador (opcional)')}
   ${row('Categorias',chips('cats',QS_OPTS,L.cfg.cats))}${row('Tempo',seg('time',[[45,'45 s'],[60,'1 min'],[90,'1:30'],[120,'2 min']],L.cfg.time))}
   ${row('Como responder',seg('ctl',[['toque','Tocar na tela'],['inclinar','Inclinar o celular']],L.cfg.ctl))}
   <p class="muted">${L.cfg.ctl==='inclinar'?'Tela para o chão: acertou. Tela para o teto: passou. Tocar também funciona.':'Lado direito: acertou. Lado esquerdo: passou.'}</p>
   <button class="btn huge" data-a="qs.lgo">${IC('play')}Começar</button></main>`;
  const who=L.names.length?L.names[L.pi%L.names.length]:'',wid='p'+(L.pi%Math.max(1,L.names.length));
  if(L.ph==='ready')return `<main class="qs"><section class="qs-me turn">${qsHead(wid,who||'Você','?','big')}<p>${who?'Vez de':'Prontos?'}</p><h2>${esc(who||'Celular na testa')}</h2><p>Coloque o celular deitado na testa, com a tela para a turma.</p><button class="btn huge" data-a="qs.lplay">${IC('play')}Começar</button></section>${this.lscore(L)}${L.names.length&&L.pi>=L.names.length?`<button class="btn ghost" data-a="qs.lend">${IC('trophy')}Encerrar e ver o pódio</button>`:''}</main>`;
  if(L.ph==='count')return `<div class="hu huc" data-k="hu-c"><div class="hu-c"><p>Celular na testa</p><b class="hu-n" id="hu-n">${Math.max(1,Math.ceil((L.end-Date.now())/1000))}</b></div></div>`;
  if(L.ph==='play'){const c=L.deck[L.i],n=qsName(c),hits=L.res.filter(r=>r[1]).length;return `<div class="hu" data-k="hu-p"><button class="hu-z no" data-a="qs.lres" data-v="0" aria-label="Passou">${IC('skip')}<span>Passou</span></button><div class="hu-c" data-k="hc${L.res.length}">${catIcon(qsKey(c))}<h2 class="${n.length>14?'long':''}">${esc(n)}</h2></div><button class="hu-z yes" data-a="qs.lres" data-v="1" aria-label="Acertou">${IC('check')}<span>Acertou</span></button><div class="hu-top">${ring(L.end,L.cfg.time*1000)}<span class="hu-hits">${IC('check')}${hits}</span></div></div>`}
  if(L.ph==='res'){const n=L.res.filter(r=>r[1]).length;return `<main class="qs"><section class="qs-me done">${who?av(wid,who,'xxl'):''}<p>${esc(who||'Você')} fez</p><h2>${n} ponto${n===1?'':'s'}</h2></section><ul class="np-res">${L.res.map(([c,r])=>`<li class="r${r}">${catIcon(qsKey(c))}<span>${esc(qsName(c))}</span><b>${IC(r?'check':'skip')}${r?'acertou':'passou'}</b></li>`).join('')||'<li>Nenhuma carta nesta vez.</li>'}</ul><button class="btn huge" data-a="qs.lnext">${L.names.length?'Próximo jogador':'Jogar de novo'}</button>${this.lscore(L)}</main>`}
  if(L.ph==='end'){const rk=ranked(L.names,n=>L.sc[n]||0,n=>n);const w=rk.filter(r=>r.pos===1);return `<main class="qs">${winHead(w.length>1?'Empate no topo!':`${esc(w[0].n)} venceu!`,'Mestre da adivinhação.')}${podium(rk)}${lEnd('qs.lgo')}</main>`}
  return ''},
 lscore(L){if(!L.names.length)return '';return `<ul class="sb">${ranked(L.names,n=>L.sc[n]||0,n=>n).map(r=>`<li>${av(r.id,r.n,'sm')}<span>${esc(r.n)}</span><b>${r.v}</b></li>`).join('')}</ul>`},
 ltick(now){const L=S.L;if(!L)return;
  if(L.ph==='count'){const n=Math.ceil((L.end-now)/1000),e=$('#hu-n');if(n<=0){L.ph='play';L.end=now+L.cfg.time*1000;Snd.whistle();App.render()}else if(e&&e.textContent!=n){e.textContent=n;Snd.beep()}}
  else if(L.ph==='play'&&now>=L.end){L.ph='res';if(L.names.length){const w=L.names[L.pi%L.names.length];L.sc[w]=(L.sc[w]||0)+L.res.filter(r=>r[1]).length}App.render()}}};
ACT['qs.guess']=()=>{const s=clean(S.show.inp_qsg,40);if(!s)return;S.show.inp_qsg='';const e=$('#qsg');if(e)e.value='';Net.send({k:'guess',s})};
ACT['qs.pass']=()=>Net.send({k:'pass'});ACT['qs.quit']=()=>{if(!S.qq){S.qq=1;toast('Toque de novo em Desistir para confirmar.');setTimeout(()=>S.qq=0,3000);return}S.qq=0;Net.send({k:'quit'})};
ACT['qs.conf']=v=>Net.send({k:'conf',id:v});ACT['qs.endg']=()=>{if(!S.qe){S.qe=1;toast('Toque de novo para encerrar a partida.');setTimeout(()=>S.qe=0,3000);return}S.qe=0;Net.send({k:'endg'})};
ACT['qs.hint']=()=>Net.send({k:'hint'});
ACT['qs.addp']=()=>addName('qsp','qsNames');
ACT['qs.delp']=v=>{S.L.names.splice(+v,1);LS.set('qsNames',S.L.names);App.render()};
ACT['qs.lgo']=()=>{const L=S.L;L.deck=qsPool(L.cfg.cats);L.i=0;L.pi=0;L.sc={};L.res=[];L.ph='ready';if(L.cfg.ctl==='inclinar')Tilt.ask();App.render()};
ACT['qs.lplay']=()=>{const L=S.L;L.res=[];L.end=Date.now()+3000;L.ph='count';Snd.beep();if(L.cfg.ctl==='inclinar')Tilt.ask();try{const d=document.documentElement;d.requestFullscreen&&d.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}App.render()};
ACT['qs.lres']=v=>{const L=S.L;if(L.ph!=='play')return;const ok=v==='1';used('qs',L.deck[L.i]);ok?Snd.ok():Snd.tap();vib(ok?80:30);fx(ok?'Acertou!':'Passou',ok?'ok':'skip',450);L.res.push([L.deck[L.i],ok?1:0]);L.i++;if(L.i>=L.deck.length){L.deck=qsPool(L.cfg.cats);L.i=0}App.render()};
ACT['qs.lnext']=()=>{const L=S.L;L.pi++;L.ph='ready';try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}App.render()};
ACT['qs.lend']=()=>{S.L.ph='end';App.render()};
/* inclinar: tela para o chão = acertou, para o teto = passou; precisa voltar ao meio antes da próxima */
const Tilt={on:false,ready:true,ios:/iPad|iPhone|iPod/.test(navigator.userAgent),
 async ask(){if(this.on)return;try{if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted')return toast('Sem permissão para o sensor. Use o toque na tela.')}}catch(e){return}
  this.on=true;addEventListener('devicemotion',e=>this.move(e))},
 move(e){const L=S.L;if(S.scr!=='local'||S.gid!=='quem'||!L||L.ph!=='play'||L.cfg.ctl!=='inclinar'){this.ready=false;return}const a=e.accelerationIncludingGravity;if(!a||a.z==null)return;const z=this.ios?-a.z:a.z;
  if(Math.abs(z)<4)this.ready=true;else if(this.ready&&Math.abs(z)>7){this.ready=false;ACT['qs.lres'](z<0?'1':'0')}}};

/* ===================== EU DUVIDO! ===================== */
const ED_OPTS=Object.entries(ED_CATS);
function edDeck(cats){const c=cats&&cats.length?cats:Object.keys(ED_CATS);const d=[];ED_FACTS.forEach((f,i)=>{if(c.includes(f[0]))d.push(i)});return fresh('ed',d.length?d:ED_FACTS.map((f,i)=>i))}
function edDraw(g){if(g.di>=g.deck.length){g.deck=shuffle(g.deck);g.di=0}g.card=g.deck[g.di++];used('ed',g.card)}
function edReveal(g){const tell=g.ord[g.ti],truth=ED_FACTS[g.card][1]===1;let fooled=0;const ok=[];
 for(const id of g.ord){if(id===tell)continue;const v=g.V[id];if(!v)continue;const sure=v===v.toUpperCase(),right=(v.toLowerCase()==='a')===truth;if(right){ok.push(id);g.sc[id]=(g.sc[id]||0)+(sure?2:1)}else{fooled++;if(sure)g.sc[id]=(g.sc[id]||0)-1}}
 g.sc[tell]=(g.sc[tell]||0)+fooled*(g.dbl?2:1);g.rv={ok,fooled};g.ph='rev'}
function edNext(g,rounds){g.ti++;if(g.ti>=g.ord.length){g.ti=0;g.rn++}if(g.rn>rounds){g.ph='end';return}g.V={};g.rv=null;g.sw=0;edDraw(g);g.ph='vote'}
function edFact(g,secret,who){const f=ED_FACTS[g.card];return `<article class="ed-card ${who?'say':''}" data-k="f${g.card}"><header>${catIcon(f[0])}<span>${ED_CATS[f[0]]}</span></header><p>${esc(f[2])}</p>${secret?`<span class="stamp ${f[1]?'v':'m'}">${f[1]?'É verdade':'É mentira'}</span>`:''}</article>${who?`<div class="ed-by">${av(who[0],who[1],'xl')}<b>${esc(who[1])}</b><small>${who[2]||'está contando'}</small></div>`:''}`}
/* suspense antes do carimbo */
const ED_WAIT=1500;const edRid=g=>g.card+'-'+g.ti+'-'+g.rn;
function edSus(g){const r=edRid(g);if(S.edr!==r){S.edr=r;S.edt=Date.now()+ED_WAIT;Snd.drum(10);setTimeout(()=>{if(S.edr!==r)return;ED_FACTS[g.card][1]?Snd.ok():Snd.bad();vib(120);App.render()},ED_WAIT+20)}return Date.now()<S.edt}
function edRevView(g,names,next){const f=ED_FACTS[g.card],tell=g.ord[g.ti];
 if(edSus(g))return `<section class="ed-sus" data-k="sus"><div class="ed-q" aria-hidden="true"><i>?</i></div><h2>E a resposta é</h2></section>`;
 const col=(x,t)=>{const ids=g.ord.filter(id=>id!==tell&&(g.V[id]||'').toLowerCase()===x),right=(x==='a')===!!f[1];return `<div class="${right?'ok':'no'}"><h3>${IC(right?'check':'x')}${t}</h3><ul>${ids.map(id=>{const sure=g.V[id]===g.V[id].toUpperCase();return `<li>${av(id,names(id),'lg')}<span>${esc(names(id))}</span><em>${right?(sure?'+2':'+1'):(sure?'−1':'0')}</em>${sure?`<small>${IC('star')}certeza</small>`:''}</li>`}).join('')||'<li class="nil">Ninguém</li>'}</ul></div>`};
 const nv=g.ord.filter(id=>id!==tell&&!g.V[id]);
 return `<section class="ed-rev" data-k="rv"><span class="stamp ${f[1]?'v':'m'} big">${f[1]?'Verdade':'Mentira'}</span>${edFact(g)}<p class="ed-why">${esc(f[3])}</p><div class="ed-cols">${col('a','Acreditou')}${col('d','Duvidou')}</div>${nv.length?`<p class="muted c">Não votou: ${nv.map(id=>esc(names(id))).join(', ')}.</p>`:''}
 <p class="ed-tell">${av(tell,names(tell),'sm')}<span>${g.rv.fooled?`<b>${esc(names(tell))}</b> enganou ${g.rv.fooled} pessoa${g.rv.fooled===1?'':'s'}`:`<b>${esc(names(tell))}</b> não enganou ninguém`}</span><em>+${g.rv.fooled}</em></p>${next}</section>`}
function edRank(g,names){return `<ul class="sb">${ranked(g.ord,id=>g.sc[id]||0,names).map(r=>`<li data-k="r-${esc(r.id)}">${av(r.id,r.n,'sm')}<span>${esc(r.n)}</span><b>${r.v}</b></li>`).join('')}</ul>`}
const edTurn=(g,rounds,names)=>`<p class="ed-turn">Rodada ${g.rn} de ${rounds}<span class="dots" aria-hidden="true">${g.ord.map((id,i)=>`<i class="${i<g.ti?'d':i===g.ti?'on':''}"></i>`).join('')}</span></p>`;
GAMES.duvido={name:'Eu Duvido!',line:'Conte com convicção. A turma decide: verdade ou mentira?',ppl:'3 a 16 jogadores',
 localHint:'O contador vê o segredo e passa adiante',onlineHint:'Cada um vota no próprio celular',
 rules:'Na sua vez, você recebe um fato e descobre, só você, se ele é verdade ou mentira. Defenda o fato como se fosse verdade. A turma vota: Acredito ou Eu duvido. Quem acerta ganha 1 ponto; você ganha 1 ponto por pessoa enganada.',
 cfg0:()=>({rounds:2,cats:[]}),
 cfgUI(c,on){return row('Rodadas (cada um conta)',seg('rounds',[[1,'1 vez'],[2,'2 vezes'],[3,'3 vezes']],c.rounds,on))+row('Categorias <small>(nenhuma = todas)</small>',chips('cats',ED_OPTS,c.cats,on))},
 canStart(G){return G.players.length>=3?true:'Precisa de pelo menos 3 pessoas.'},
 init(G){const g={ph:'vote',ord:shuffle(G.players.map(p=>p.id)),ti:0,rn:1,deck:edDeck(G.cfg.cats),di:0,card:0,V:{},sc:{},rv:null,sw:0};edDraw(g);return g},
 act(g,pid,a,G){const tell=g.ord[g.ti],H=pid===G.host;
  if(a.k==='v'&&g.ph==='vote'&&pid!==tell&&g.ord.includes(pid)&&['a','d','A','D'].includes(a.x))g.V[pid]=a.x;
  else if(a.k==='swap'&&g.ph==='vote'&&pid===tell&&!Object.keys(g.V).length&&g.sw<2){g.sw++;edDraw(g)}
  else if(a.k==='reveal'&&g.ph==='vote'&&(pid===tell||H))edReveal(g);
  else if(a.k==='next'&&g.ph==='rev'&&(pid===tell||H))edNext(g,G.cfg.rounds)},
 key:g=>g.rn+'.'+g.ti,
 view(g,G,me){const tell=g.ord[g.ti],names=id=>pname(G,id);
  if(g.ph==='end')return `<main class="ed">${edWin(g,names)}${podium(ranked(g.ord,id=>g.sc[id]||0,names))}${endBtns(G)}</main>`;
  const head=edTurn(g,G.cfg.rounds,names);
  if(g.ph==='rev')return `<main class="ed">${head}${edRevView(g,names,me===tell||me===G.host?'<button class="btn huge" data-a="ed.next">Próximo contador</button>':'')}${Date.now()<S.edt?'':edRank(g,names)}</main>`;
  const voters=g.ord.filter(id=>id!==tell),nv=voters.filter(id=>g.V[id]).length;
  const who=`<ul class="ed-who">${voters.map(id=>`<li class="${g.V[id]?'ok':''}" data-k="v-${esc(id)}">${av(id,names(id),'lg')}<span>${esc(names(id))}</span></li>`).join('')}</ul>`;
  if(me===tell)return `<main class="ed">${head}<h2 class="ed-h">Sua vez de contar</h2>${edFact(g,true)}<p class="ed-tip">Leia em voz alta e defenda como se fosse verdade. Só você sabe a resposta.</p>${who}
   <button class="btn huge" data-a="ed.reveal">Revelar (${nv} de ${voters.length} votaram)</button>${!nv&&g.sw<2?`<button class="btn ghost small" data-a="ed.swap">${IC('shuf')}Trocar este fato</button>`:''}</main>`;
  if(S.edc!==g.card+'|'+g.rn+'|'+g.ti){S.edc=g.card+'|'+g.rn+'|'+g.ti;S.show.edc=false}
  const my=(g.V[me]||'').toLowerCase(),sure=g.V[me]?g.V[me]===g.V[me].toUpperCase():!!S.show.edc;
  return `<main class="ed">${head}${edFact(g,false,[tell,names(tell)])}
   ${g.ord.includes(me)?`<div class="ed-btns"><button class="btn ed-a ${my==='a'?'on':''}" aria-pressed="${my==='a'}" data-a="ed.v" data-v="a">${IC('up')}Acredito</button><button class="btn ed-d ${my==='d'?'on':''}" aria-pressed="${my==='d'}" data-a="ed.v" data-v="d">${IC('brow')}Eu duvido!</button></div><button class="sure ${sure?'on':''}" data-a="ed.sure" aria-pressed="${sure}"><span class="box">${sure?IC('check'):''}</span><span><b>Tenho certeza</b><small>Vale 2 pontos se acertar, mas perde 1 se errar.</small></span></button><p class="muted c">${my?'Voto registrado. Dá para mudar até a revelação.':'Escolha antes da revelação.'}</p>`:'<p class="muted c">Você está assistindo esta partida.</p>'}
   ${who}${me===G.host?`<button class="btn ghost small" data-a="ed.reveal">Revelar agora (${nv} de ${voters.length} votaram)</button>`:''}</main>`},
 lnew:()=>({ph:'setup',cfg:{rounds:2,cats:[]},names:LS.get('edNames',[]),g:null,peek:0}),
 lview(L){if(L.ph==='setup')return `<main class="ed setup">${cover('duvido','Quem conta vê o segredo. Depois a turma vota e você marca aqui.')}
   ${nameBox('edp','ed.addp','ed.delp',L.names)}${this.cfgUI(L.cfg,true)}<button class="btn huge" data-a="ed.lgo" ${L.names.length>=3?'':'disabled'}>${IC('play')}Começar</button>${L.names.length<3?'<p class="muted c">Mínimo de 3 jogadores.</p>':''}</main>`;
  const g=L.g,names=id=>L.names[+id.slice(1)]||'?',tell=g.ord[g.ti];
  const head=edTurn(g,L.cfg.rounds,names);
  if(g.ph==='end')return `<main class="ed">${edWin(g,names)}${podium(ranked(g.ord,id=>g.sc[id]||0,names))}${lEnd('ed.lgo')}</main>`;
  if(g.ph==='rev')return `<main class="ed">${head}${edRevView(g,names,'<button class="btn huge" data-a="ed.lnext">Próximo contador</button>')}${Date.now()<S.edt?'':edRank(g,names)}</main>`;
  if(L.peek===0)return `<main class="ed">${head}<section class="pass"><p>Passe o celular para</p>${av(tell,names(tell),'xxl')}<h2>${esc(names(tell))}</h2><button class="btn huge" data-a="ed.lpeek">Sou eu. Ver o fato</button></section></main>`;
  if(L.peek===1)return `<main class="ed">${head}<h2 class="ed-h">Só você pode ver</h2>${edFact(g,true)}<p class="ed-tip">Decore a resposta, esconda e conte o fato como se fosse verdade.</p><button class="btn huge" data-a="ed.lshow">Esconder a resposta</button>${g.sw<2?`<button class="btn ghost small" data-a="ed.lswap">${IC('shuf')}Trocar este fato</button>`:''}</main>`;
  const vs=g.ord.filter(id=>id!==tell),nv=vs.filter(id=>g.V[id]).length;
  return `<main class="ed">${head}${edFact(g,false,[tell,names(tell)])}<p class="ed-tip">Cada um diz o voto em voz alta. Marque aqui:</p><ul class="ed-pick">${vs.map(id=>{const v=g.V[id]||'',l=v.toLowerCase(),c=v&&v===v.toUpperCase();return `<li data-k="k-${id}">${av(id,names(id),'lg')}<span>${esc(names(id))}</span><div><button class="ed-a ${l==='a'?'on':''}" aria-pressed="${l==='a'}" data-a="ed.lv" data-v="${id}:a">Acredita</button><button class="ed-d ${l==='d'?'on':''}" aria-pressed="${l==='d'}" data-a="ed.lv" data-v="${id}:d">Duvida</button><button class="ed-s ${c?'on':''}" aria-pressed="${!!c}" data-a="ed.lc" data-v="${id}" aria-label="${esc(names(id))} tem certeza">${IC('star')}</button></div></li>`}).join('')}</ul><p class="muted c">A estrela marca quem tem certeza: vale 2 pontos, mas perde 1 se errar.</p><button class="btn huge" data-a="ed.lrev" ${nv?'':'disabled'}>Revelar (${nv} de ${vs.length})</button></main>`}};
ACT['ed.v']=v=>{Snd.tap();Net.send({k:'v',x:S.show.edc?v.toUpperCase():v})};
ACT['ed.sure']=()=>{const g=Net.G.g,cur=g.V[ME.id];S.show.edc=cur?!(cur===cur.toUpperCase()):!S.show.edc;if(cur)Net.send({k:'v',x:S.show.edc?cur.toUpperCase():cur.toLowerCase()});else App.render()};ACT['ed.reveal']=()=>Net.send({k:'reveal'});ACT['ed.next']=()=>Net.send({k:'next'});ACT['ed.swap']=()=>Net.send({k:'swap'});
ACT['ed.addp']=()=>addName('edp','edNames');
ACT['ed.delp']=v=>{S.L.names.splice(+v,1);LS.set('edNames',S.L.names);App.render()};
ACT['ed.lgo']=()=>{const L=S.L;const g={ph:'vote',ord:shuffle(L.names.map((n,i)=>'p'+i)),ti:0,rn:1,deck:edDeck(L.cfg.cats),di:0,card:0,V:{},sc:{},rv:null,sw:0};edDraw(g);L.g=g;L.peek=0;L.ph='game';App.render()};
ACT['ed.lpeek']=()=>{S.L.peek=1;App.render()};ACT['ed.lshow']=()=>{S.L.peek=2;App.render()};ACT['ed.lswap']=()=>{S.L.g.sw++;edDraw(S.L.g);App.render()};
ACT['ed.lv']=v=>{const [id,x]=v.split(':');const g=S.L.g;const cur=g.V[id]||'';const sure=cur&&cur===cur.toUpperCase();if(cur.toLowerCase()===x)delete g.V[id];else g.V[id]=sure?x.toUpperCase():x;App.render()};
ACT['ed.lc']=id=>{const g=S.L.g;const v=g.V[id];if(!v)return toast('Marque Acredita ou Duvida primeiro.');g.V[id]=v===v.toUpperCase()?v.toLowerCase():v.toUpperCase();App.render()};
ACT['ed.lrev']=()=>{const g=S.L.g;edReveal(g);S.edr='';App.render()};
ACT['ed.lnext']=()=>{edNext(S.L.g,S.L.cfg.rounds);S.L.peek=0;App.render()};

function edWin(g,names){const top=g.ord.slice().sort((a,b)=>(g.sc[b]||0)-(g.sc[a]||0));const best=g.sc[top[0]]||0;const ws=top.filter(id=>(g.sc[id]||0)===best);return winHead(ws.length>1?'Empate no topo!':`${esc(names(ws[0]))} venceu!`,ws.length>1?ws.map(id=>esc(names(id))).join(', ').replace(/, ([^,]*)$/,' e $1')+`, com ${best} ponto${best===1?'':'s'}.`:`${best} ponto${best===1?'':'s'}. Mestre do blefe.`)}


/* ===================== BRASILEIRÃO DE BOTÃO ===================== */
const BF={W:600,H:900,R:25,RB:12,RK:31,GW:180,AW:300,AH:130,FR:.9875,FRB:.9915,FRK:.975,E:.86,EW:.78,MAXV:1500,DT:1/120};
const BT_FORM=[[300,858],[150,705],[450,705],[300,615],[170,540],[430,540]];
const btTeamOf=i=>i<6?0:1;
const btMult=(g,i)=>{const t=btTeam(i<6?g.ta:g.tb);return(.9+t.r*.04)*(i%6===3?1.1:1)};
function btForm(g){const pc=[];for(let t=0;t<2;t++)for(const[x,y]of BT_FORM)pc.push(t?[BF.W-x,BF.H-y]:[x,y]);pc.push([300,450]);
 for(let i=0;i<12;i++)if(g.out[i])pc[i]=[-999,-999];g.pc=pc}
function btBodies(pc,out){return pc.map((p,i)=>({x:p[0],y:p[1],vx:0,vy:0,i,r:i===12?BF.RB:i%6===0?BF.RK:BF.R,m:i===12?.45:i%6===0?2.4:1,out:i<12&&!!out[i]}))}
function btStep(B,ev){const dt=BF.DT,W=BF.W,H=BF.H,L=W/2-BF.GW/2,Rr=W/2+BF.GW/2;
 for(const b of B){if(b.out)continue;b.x+=b.vx*dt;b.y+=b.vy*dt}
 for(let i=0;i<B.length;i++){const a=B[i];if(a.out)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b.out)continue;
  const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=rr*rr||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=rr-d,im=1/a.m+1/b.m;
  a.x-=nx*ov*(1/a.m)/im;a.y-=ny*ov*(1/a.m)/im;b.x+=nx*ov*(1/b.m)/im;b.y+=ny*ov*(1/b.m)/im;
  const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<0){if(ev.fxs&&vn<-50)ev.fxs.push([a.x+nx*a.r,a.y+ny*a.r,-vn]);const J=-(1+BF.E)*vn/im;a.vx-=J*nx/a.m;a.vy-=J*ny/a.m;b.vx+=J*nx/b.m;b.vy+=J*ny/b.m}
  if(ev.first==null&&(i===ev.s||j===ev.s)){const o=i===ev.s?j:i;if(o===12){ev.first='ball'}else if(btTeamOf(o)!==btTeamOf(ev.s)){ev.first='opp';ev.fx=(a.x+b.x)/2;ev.fy=(a.y+b.y)/2;ev.victim=o}}}}
 for(const b of B){if(b.out)continue;const ball=b.i===12;
  if(b.x<b.r){b.x=b.r;b.vx=-b.vx*BF.EW}if(b.x>W-b.r){b.x=W-b.r;b.vx=-b.vx*BF.EW}
  const mouth=ball&&b.x-b.r>=L&&b.x+b.r<=Rr;
  if(mouth){if(b.y+b.r<0&&!ev.goal)ev.goal=1;if(b.y-b.r>H&&!ev.goal)ev.goal=2;}
  else{if(b.y<b.r){b.y=b.r;b.vy=-b.vy*BF.EW}if(b.y>H-b.r){b.y=H-b.r;b.vy=-b.vy*BF.EW}}
  if(b.i===0||b.i===6){const x0=W/2-BF.AW/2+b.r,x1=W/2+BF.AW/2-b.r,y0=b.i===0?H-BF.AH+b.r:b.r,y1=b.i===0?H-b.r:BF.AH-b.r;
   if(b.x<x0){b.x=x0;b.vx=0}if(b.x>x1){b.x=x1;b.vx=0}if(b.y<y0){b.y=y0;b.vy=0}if(b.y>y1){b.y=y1;b.vy=0}}
  const f=ball?BF.FRB:b.i%6===0?BF.FRK:BF.FR;b.vx*=f;b.vy*=f;if(b.vx*b.vx+b.vy*b.vy<16){b.vx=0;b.vy=0}}
 return B.every(b=>b.out||(b.vx===0&&b.vy===0))}
const btQ=v=>Math.round(v*100)/100;
function btSim(pc,out,s,vx,vy){const B=btBodies(pc,out);B[s].vx=vx;B[s].vy=vy;const ev={s,first:null,goal:0};let n=0;while(n<4000){n++;if(btStep(B,ev)||ev.goal)break}
 return{pc:B.map(b=>b.out?[-999,-999]:[btQ(b.x),btQ(b.y)]),ev}}
function btInit(cfg,now){const g={ph:'play',ta:cfg.a,tb:cfg.b,fmt:cfg.fmt,gl:cfg.gl||3,sc:[0,0],pos:rnd(2),tc:0,n:0,fc:Array(12).fill(0),yc:Array(12).fill(0),out:Array(12).fill(0),st:[[0,0,0],[0,0,0]],shot:null,msg:null,end:cfg.fmt==='tempo'?now+cfg.min*60000:0};btForm(g);return g}
function btMsg(g,t,x){g.msg={n:(g.msg?g.msg.n:0)+1,t,x}}
function btShoot(g,s,vx,vy,now){if(g.ph!=='play'||g.out[s]||btTeamOf(s)!==g.pos)return false;const sp=Math.sqrt(vx*vx+vy*vy),mx=BF.MAXV*btMult(g,s)*1.001;if(!(sp>0))return false;if(sp>mx){vx*=mx/sp;vy*=mx/sp}
 const from=g.pc.map(p=>p.slice());vx=btQ(vx);vy=btQ(vy);const r=btSim(from,g.out,s,vx,vy);g.n++;g.shot={n:g.n,s,vx:btQ(vx),vy:btQ(vy),from};g.pc=r.pc;if(g.st)g.st[g.pos][0]++;const ev=r.ev,T=g.pos,O=1-T,tn=t=>btTeam(t?g.tb:g.ta).s;
 if(ev.goal){const sc=ev.goal===1?0:1;g.sc[sc]++;btMsg(g,'gol',`GOOOL ${btDo(tn(sc))}!`);btForm(g);g.pos=1-sc;g.tc=0;if(g.fmt==='gols'&&g.sc[sc]>=g.gl)g.ph='end';return true}
 if(ev.first==='opp'){g.fc[s]++;if(g.st)g.st[T][1]++;let txt='Falta!',t='falta';
  if(g.yc[s]>=1&&g.fc[s]>=3){g.out[s]=1;g.pc[s]=[-999,-999];txt='Cartão vermelho! Botão expulso.';t='verm';if(g.st)g.st[T][2]++}
  else if(g.yc[s]===0&&(g.fc[s]>=2||Math.random()<.3)){g.yc[s]=1;txt='Falta e cartão amarelo!';t='amar';if(g.st)g.st[T][2]++}
  const inOwn=T===0?ev.fy>BF.H-BF.AH&&Math.abs(ev.fx-300)<BF.AW/2:ev.fy<BF.AH&&Math.abs(ev.fx-300)<BF.AW/2;
  if(inOwn){const sy=T===0?BF.H-95:95,dir=T===0?-1:1;g.pc[12]=[300,sy];for(let i=0;i<12;i++){if(g.out[i]||i===(T===0?0:6))continue;const p=g.pc[i];if(Math.abs(p[0]-300)<BF.AW/2+BF.R&&(T===0?p[1]>BF.H-BF.AH-BF.R:p[1]<BF.AH+BF.R))p[1]=T===0?BF.H-BF.AH-BF.R-4:BF.AH+BF.R+4}
   const st=O===0?3:9;if(!g.out[st])g.pc[st]=[300,sy+dir*(-48)];txt='Pênalti! '+txt;t='pen'}
  g.pos=O;g.tc=0;btMsg(g,t,txt);return true}
 if(ev.first==='ball'){g.tc++;if(g.tc>=3){g.pos=O;g.tc=0;btMsg(g,'vez',`3 toques. Bola ${btDo(tn(O))}`)}else g.msg=g.msg&&{...g.msg,t:'',x:''}}
 else{g.pos=O;g.tc=0;btMsg(g,'vez',`Errou a bola. Vez ${btDo(tn(O))}`)}return true}
function btCpu(g,lvl){const T=g.pos,ball=g.pc[12],gx=300,gy=T===0?-20:BF.H+20;let dx=gx-ball[0],dy=gy-ball[1],dl=Math.hypot(dx,dy);dx/=dl;dy/=dl;
 const cx=ball[0]-dx*(BF.R+BF.RB-2),cy=ball[1]-dy*(BF.R+BF.RB-2);let best=null,bc=1e9;
 for(let k=0;k<6;k++){const i=T*6+k;if(g.out[i])continue;const p=g.pc[i];const vx=cx-p[0],vy=cy-p[1],d=Math.hypot(vx,vy);if(d<1)continue;const al=(vx*dx+vy*dy)/d;const c=d+(1-al)*320+(k===0?260:0);if(c<bc){bc=c;best={i,vx,vy,d}}}
 if(!best){const i=T*6+[1,2,3,4,5,0].find(k=>!g.out[T*6+k]);return{i,vx:0,vy:T?400:-400}}
 const noise=[.16,.08,.035][lvl-1]||.08;const a=Math.atan2(best.vy,best.vx)+(Math.random()*2-1)*noise;const sp=Math.min(BF.MAXV*btMult(g,best.i),380+best.d*2.6)*(1+(Math.random()*2-1)*noise);
 return{i:best.i,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp}}

/* ---- botões dos times ---- */
const btStars=n=>`<span class="stars" aria-label="${n} estrelas">${[1,2,3,4,5].map(k=>`<i class="${k<=n?'on':''}"></i>`).join('')}</span>`;
const btPatSvg=t=>t.p==='v'?[-14,0,14].map(x=>`<rect x="${x-3.5}" y="-24" width="7" height="48" fill="${t.c2}"/>`).join(''):t.p==='h'?[-14,0,14].map(y=>`<rect x="-24" y="${y-3.5}" width="48" height="7" fill="${t.c2}"/>`).join(''):t.p==='d'?`<path d="M-24 -10L10 -24h14L-10 24h-14z" fill="${t.c2}"/>`:'';
const btDisc=(t,cls='')=>`<svg class="disc ${cls}" viewBox="-34 -34 68 70" aria-hidden="true"><ellipse cx="1.500" cy="4" rx="30" ry="29" fill="#000" opacity=".3"/><circle r="30" fill="${t.c2}"/><circle r="30" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.500"/><clipPath id="ck-${t.id}"><circle r="23"/></clipPath><g clip-path="url(#ck-${t.id})"><circle r="23" fill="${t.c1}"/>${btPatSvg(t)}<rect x="-23" y="-8.500" width="46" height="17" fill="${t.c1}"/></g><circle r="23" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.500"/><text y="5" text-anchor="middle" font-family="Bungee" font-size="14" fill="${t.tx}">${t.s}</text><path d="M-20 -12a24 24 0 0 1 24 -11" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function btPick(c,on){const copa=c.mode==='copa',slot=copa?'a':(S.show.btSlot||'a');
 const sl=f=>{const t=btTeam(c[f]);return `<button class="slot ${on&&slot===f?'on':''}" data-a="bt.slot" data-v="${f}" ${on&&!copa?'':'disabled'} aria-pressed="${slot===f}">${btDisc(t)}<b>${esc(t.n)}</b>${btStars(t.r)}</button>`};
 return `<div class="slots ${copa?'one':''}">${sl('a')}${copa?'':`<span class="vs">×</span>${sl('b')}`}</div>${on?`<div class="teams" role="group" aria-label="Escolher time">${BT_TEAMS.map(t=>`<button data-a="bt.team" data-v="${t.id}" class="${c[slot]===t.id?'on':''} ${!copa&&c[slot==='a'?'b':'a']===t.id?'other':''}" aria-label="${esc(t.n)}, ${t.r} estrelas" title="${esc(t.n)}">${btDisc(t)}</button>`).join('')}</div>`:''}`}
ACT['bt.slot']=v=>{S.show.btSlot=v;App.render()};
ACT['bt.team']=v=>{const c=curCfg();if(!c)return;const f=c.mode==='copa'?'a':(S.show.btSlot||'a'),o=f==='a'?'b':'a';Snd.tap();if(c.mode!=='copa'&&c[o]===v)return toast('Esse time já está do outro lado.');if(f==='a')S.show.btSlot='b';setCfg(f,v)};

/* ---- desenho e controle ---- */
const BV={cv:null,ctx:null,anim:null,shown:0,flip:false,drag:null,raf:0,scale:1,ox:0,oy:0,msgN:0,msgUntil:0,cpuT:0,hold:0,hp:null,tw:null,trail:[],sparks:[],shake:0,bg:null,spr:{}};
function btReset(){Object.assign(BV,{shown:0,anim:null,msgN:0,msgUntil:0,cpuT:0,hold:0,hp:null,tw:null,trail:[],sparks:[],drag:null,shake:0})}
function btG(){return S.scr==='local'?S.L&&S.gid==='botao'&&S.L.g:Net.G&&Net.G.ph==='game'&&Net.G.game==='botao'&&Net.G.g}
const btBusy=()=>!!(BV.anim||BV.hold||BV.tw);
function btMySide(){if(S.scr==='local'){const L=S.L;if(L.cfg.cpu)return 0;return btBusy()||!L.g?-2:L.g.pos}const G=Net.G;return G&&G.g&&G.g.side?G.g.side.indexOf(ME.id):-1}
function btCanShoot(){const g=btG();if(!g||g.ph!=='play'||btBusy())return false;const s=btMySide();return s===g.pos||(S.scr==='local'&&!S.L.cfg.cpu)}
const btDo=n=>(n==='Chapecoense'?'da ':'do ')+n;
function btRoot(g){return `<div id="bt-root" class="bt"><div class="bt-hud" id="bt-hud" data-keep></div><div class="bt-wrap" id="bt-wrap" data-keep><canvas id="bt-cv" aria-label="Campo de futebol de botão"></canvas><div class="bt-msg" id="bt-msg" aria-live="polite"></div></div><p class="bt-tip" id="bt-tip" data-keep>Puxe um botão para trás e solte. A mira mostra o que ele vai acertar.</p></div>`}
function btMount(){const cv=$('#bt-cv');if(!cv||cv===BV.cv)return;BV.cv=cv;BV.ctx=cv.getContext('2d');
 new ResizeObserver(()=>btResize()).observe($('#bt-wrap'));btResize();
 cv.addEventListener('pointerdown',btDown);cv.addEventListener('pointermove',btMove);cv.addEventListener('pointerup',btUp);cv.addEventListener('pointercancel',()=>{BV.drag=null});
 if(!BV.raf){const loop=()=>{BV.raf=requestAnimationFrame(loop);try{btFrame()}catch(e){console.error(e)}};loop()}}
function btResize(){const w=$('#bt-wrap');if(!w||!BV.cv||!w.contains(BV.cv))return;const cw=w.clientWidth,ch=w.clientHeight;if(!cw||!ch)return;const sc=Math.min(cw/(BF.W+48),ch/(BF.H+112));const dpr=Math.min(3,window.devicePixelRatio||1);
 BV.cv.width=cw*dpr;BV.cv.height=ch*dpr;BV.cv.style.width=cw+'px';BV.cv.style.height=ch+'px';BV.scale=sc;BV.dpr=dpr;BV.ox=(cw-BF.W*sc)/2;BV.oy=(ch-BF.H*sc)/2;BV.bg=null;BV.spr={}}
function btToScreen(x,y){if(BV.flip){x=BF.W-x;y=BF.H-y}return[BV.ox+x*BV.scale,BV.oy+y*BV.scale]}
function btToField(px,py){let x=(px-BV.ox)/BV.scale,y=(py-BV.oy)/BV.scale;if(BV.flip){x=BF.W-x;y=BF.H-y}return[x,y]}
function btPt(e){const r=BV.cv.getBoundingClientRect();return btToField(e.clientX-r.left,e.clientY-r.top)}
function btDown(e){if(!btCanShoot())return;const g=btG(),[x,y]=btPt(e);let best=-1,bd=1e9;for(let k=0;k<6;k++){const i=g.pos*6+k;if(g.out[i])continue;const p=g.pc[i],d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i}}
 if(best>=0&&bd<BF.RK+34){BV.drag={i:best,x0:x,y0:y,x,y};try{BV.cv.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()}}
function btMove(e){if(!BV.drag)return;const[x,y]=btPt(e);BV.drag.x=x;BV.drag.y=y}
function btVec(d){d=d||BV.drag;if(!d)return null;const g=btG();let dx=d.x0-d.x,dy=d.y0-d.y;const l=Math.hypot(dx,dy);if(l<1)return null;const pw=Math.min(l/170,1);const sp=pw*BF.MAXV*btMult(g,d.i);return{vx:dx/l*sp,vy:dy/l*sp,pw}}
function btUp(){const d=BV.drag;BV.drag=null;if(!d||!btCanShoot())return;const v=btVec(d);if(!v||v.pw<.06)return;btFire(d.i,v.vx,v.vy)}
function btFire(i,vx,vy){const g=btG();Snd.tone(140,.08,'triangle',1);Snd.tone(320,.05,'square',.4,.01);vib(25);if(S.scr==='local'){btShoot(g,i,vx,vy,Date.now());btPlay(g)}else Net.send({k:'shot',i,vx,vy,n:g.n})}
function btPlay(g){if(!g.shot||g.shot.n===BV.shown)return;BV.shown=g.shot.n;BV.hold=0;BV.tw=null;BV.trail=[];const B=btBodies(g.shot.from,g.shot.from.map(p=>p[0]<-900?1:0));B[g.shot.s].vx=g.shot.vx;B[g.shot.s].vy=g.shot.vy;BV.anim={B,ev:{s:g.shot.s,first:null,goal:0,fxs:[]},steps:0}}
const btPos=B=>B.map(b=>b.out?[-999,-999]:[b.x,b.y]);
/* mira: até onde vai e no que encosta primeiro */
function btAim(g,i,v){const p=g.pc[i],sp=Math.hypot(v.vx,v.vy),ux=v.vx/sp,uy=v.vy/sp,r=i%6===0?BF.RK:BF.R;let D=Math.min(sp*.667,520),hit=null;
 for(let j=0;j<13;j++){if(j===i||(j<12&&g.out[j]))continue;const q=g.pc[j],R=r+(j===12?BF.RB:j%6===0?BF.RK:BF.R),dx=q[0]-p[0],dy=q[1]-p[1],al=dx*ux+dy*uy;if(al<=0)continue;const d2=dx*dx+dy*dy-al*al;if(d2>=R*R)continue;const t=al-Math.sqrt(R*R-d2);if(t<D){D=Math.max(0,t);hit=j}}
 for(const[c,u,lo,hi]of[[p[0],ux,r,BF.W-r],[p[1],uy,r,BF.H-r]]){if(u>0&&(hi-c)/u<D){D=(hi-c)/u;hit=null}if(u<0&&(lo-c)/u<D){D=(lo-c)/u;hit=null}}
 return{x:p[0]+ux*D,y:p[1]+uy*D,hit,r}}
function btFrame(){const ctx=BV.ctx,cv=BV.cv;if(!ctx||!document.body.contains(cv))return;const g=btG();if(!g||!g.pc)return;const now=Date.now();let pc=g.pc;
 if(BV.anim){const A=BV.anim;let done=false;for(let k=0;k<2;k++){A.steps++;if(btStep(A.B,A.ev)||A.ev.goal||A.steps>4000){done=true;break}}
  pc=btPos(A.B);const b=A.B[12];BV.trail.push([b.x,b.y]);if(BV.trail.length>16)BV.trail.shift();
  for(const[x,y,f]of A.ev.fxs.splice(0)){if(BV.sparks.length<30)BV.sparks.push({x,y,t:now,f:Math.min(1,f/700)});if(!A.sn||now-A.sn>45){A.sn=now;Snd.tone(260+Math.min(500,f*.4),.05,'triangle',Math.min(1,f/600))}}
  if(done){BV.anim=null;BV.hp=pc;if(A.ev.goal){BV.hold=now+1700;BV.shake=now+500;Snd.goal();Snd.crowd();vib([100,50,100,50,300]);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)confetti()}else btTween(pc,g.pc,now);btHud()}}
 else if(BV.hold){pc=BV.hp||g.pc;if(now>BV.hold){BV.hold=0;BV.trail=[];btTween(pc,g.pc,now);btHud()}}
 else if(BV.tw){const k=Math.min(1,(now-BV.tw.t)/420),e=1-Math.pow(1-k,3);pc=g.pc.map((q,i)=>{const f=BV.tw.f[i];return q[0]<-900||f[0]<-900?q:[f[0]+(q[0]-f[0])*e,f[1]+(q[1]-f[1])*e]});if(k>=1){BV.tw=null;BV.trail=[];btHud()}}
 if(g.msg&&g.msg.n!==BV.msgN&&!BV.anim){BV.msgN=g.msg.n;if(g.msg.x){BV.msgUntil=now+(g.msg.t==='gol'?1900:g.msg.t==='vez'?1100:2000);const m=$('#bt-msg');if(m){m.textContent=g.msg.x;m.className='bt-msg on t-'+g.msg.t}if(['falta','amar','verm','pen','fim'].includes(g.msg.t))Snd.whistle()}}
 if(BV.msgUntil&&now>BV.msgUntil){BV.msgUntil=0;const m=$('#bt-msg');if(m)m.className='bt-msg'}
 if(S.scr==='local'&&S.L.cfg.cpu&&g.ph==='play'&&g.pos===1&&!btBusy()&&!BV.msgUntil){if(!BV.cpuT)BV.cpuT=now+650;else if(now>BV.cpuT){BV.cpuT=0;const c=btCpu(g,S.L.cfg.cpu);btShoot(g,c.i,c.vx,c.vy,now);btPlay(g)}}
 if(g.ph==='end'&&!btPending(g)){if(!$('#bt-end'))App.render(true);return}
 btDraw(ctx,g,pc,now)}
const btPending=g=>!!(btBusy()||BV.msgUntil||(g.msg&&g.msg.x&&g.msg.n!==BV.msgN)||(g.shot&&g.shot.n!==BV.shown));
function btTween(a,b,now){if(a.some((p,i)=>p[0]>-900&&b[i][0]>-900&&Math.hypot(p[0]-b[i][0],p[1]-b[i][1])>3))BV.tw={f:a,t:now};else BV.trail=[]}
/* mesa, torcida e gramado ficam prontos numa imagem só */
function btBack(){const cw=BV.cv.width/BV.dpr,ch=BV.cv.height/BV.dpr,o=document.createElement('canvas');o.width=BV.cv.width;o.height=BV.cv.height;const c=o.getContext('2d');c.scale(BV.dpr,BV.dpr);const s=BV.scale,X=BV.ox,Y=BV.oy,W=BF.W*s,H=BF.H*s;let r=7;const rn=()=>(r=(r*16807)%2147483647)/2147483647;
 c.fillStyle='#10251a';c.fillRect(0,0,cw,ch);const cols=['#c8102e','#f2c14e','#1f58b5','#f2f2f2','#0f7a4a','#f28c28','#7a1f5c'];for(let y=4;y<ch;y+=9)for(let x=(y%18?0:5);x<cw;x+=10){c.globalAlpha=.25+rn()*.35;c.fillStyle=cols[Math.floor(rn()*7)];c.beginPath();c.arc(x,y+rn()*2,3,0,7);c.fill()}c.globalAlpha=1;
 const f=20*s,e=48*s;c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(X-f+3,Y-e+6,W+2*f,H+2*e,12*s);c.fill();c.fillStyle='#7a4a22';c.beginPath();c.roundRect(X-f,Y-e,W+2*f,H+2*e,12*s);c.fill();c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=1;for(let k=0;k<26;k++){const y=Y-e+rn()*(H+2*e);c.beginPath();c.moveTo(X-f,y);c.bezierCurveTo(X+W*.3,y+rn()*8-4,X+W*.6,y+rn()*8-4,X+W+f,y);c.stroke()}c.strokeStyle='#a3682f';c.lineWidth=2;c.beginPath();c.roundRect(X-f+2,Y-e+2,W+2*f-4,H+2*e-4,10*s);c.stroke();
 for(let k=0;k<12;k++){c.fillStyle=k%2?'#2f8a4a':'#389a53';c.fillRect(X,Y+k*H/12,W,H/12+.6)}for(let k=0;k<700;k++){c.fillStyle=k%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';c.fillRect(X+rn()*W,Y+rn()*H,1.200,3)}
 const P=(x,y)=>[X+x*s,Y+y*s],ln=pts=>{c.beginPath();pts.forEach(([x,y],i)=>{const[a,b]=P(x,y);i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke()},arc=(x,y,q,a,b)=>{const[u,v]=P(x,y);c.beginPath();c.arc(u,v,q*s,a,b);c.stroke()},dot=(x,y)=>{const[u,v]=P(x,y);c.beginPath();c.arc(u,v,Math.max(2,4*s),0,7);c.fill()};
 c.strokeStyle=c.fillStyle='rgba(244,252,240,.9)';c.lineWidth=Math.max(1.500,4*s);const m=5;ln([[m,m],[600-m,m],[600-m,900-m],[m,900-m],[m,m]]);ln([[m,450],[600-m,450]]);arc(300,450,72,0,7);dot(300,450);
 for(const t of[0,1]){const y=t?900-m:m,d=t?-1:1;ln([[150,y],[150,y+d*(130-m)],[450,y+d*(130-m)],[450,y]]);ln([[225,y],[225,y+d*52],[375,y+d*52],[375,y]]);dot(300,t?805:95);arc(300,t?805:95,62,t?Math.PI*1.200:Math.PI*.2,t?Math.PI*1.800:Math.PI*.8);arc(m,y,18,t?-Math.PI/2:0,t?0:Math.PI/2);arc(600-m,y,18,t?Math.PI:Math.PI/2,t?Math.PI*1.500:Math.PI)}
 for(const t of[0,1]){const y=t?900:0,d=t?38:-38,[a,b]=P(210,Math.min(y,y+d)),w=180*s,h=38*s;c.fillStyle='rgba(8,20,12,.75)';c.fillRect(a,b,w,h);c.strokeStyle='rgba(255,255,255,.32)';c.lineWidth=1;for(let k=1;k<15;k++){c.beginPath();c.moveTo(a+k*w/15,b);c.lineTo(a+k*w/15,b+h);c.stroke()}for(let k=1;k<4;k++){c.beginPath();c.moveTo(a,b+k*h/4);c.lineTo(a+w,b+k*h/4);c.stroke()}c.strokeStyle='#fdfdf8';c.lineWidth=Math.max(3,7*s);ln([[210,y],[210,y+d],[390,y+d],[390,y]]);
  for(const q of[0,1]){const x=q?404:-8,[u,v]=P(x,t?906:-34),bw=204*s,bh=28*s;c.fillStyle=(q+t)%2?'#ffb547':'#1d1712';c.beginPath();c.roundRect(u,v,bw,bh,4*s);c.fill();c.fillStyle=(q+t)%2?'#1d1712':'#ffb547';c.font=`${Math.max(7,17*s)}px Bungee, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('MARCELO GAMES',u+bw/2,v+bh/2+1)}}
 return o}
function btSprite(t,r,lb){const k=t.id+r.toFixed(1)+lb;if(BV.spr[k])return BV.spr[k];const z=BV.dpr,S2=Math.ceil((r*2+12)*z),o=document.createElement('canvas');o.width=o.height=S2;const c=o.getContext('2d');c.scale(z,z);const m=S2/z/2;c.translate(m,m);
 c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(2.500,4,r,r*.96,0,0,7);c.fill();c.fillStyle=t.c2;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.200;c.beginPath();c.arc(0,0,r-.8,0,7);c.stroke();
 const q=r*.77;c.save();c.beginPath();c.arc(0,0,q,0,7);c.clip();c.fillStyle=t.c1;c.fillRect(-r,-r,2*r,2*r);c.fillStyle=t.c2;const w=r*.23;if(t.p==='v')for(const x of[-.46,0,.46])c.fillRect(x*r-w/2,-r,w,2*r);if(t.p==='h')for(const y of[-.46,0,.46])c.fillRect(-r,y*r-w/2,2*r,w);if(t.p==='d'){c.beginPath();c.moveTo(-r,-r*.35);c.lineTo(r*.35,-r);c.lineTo(r*.8,-r);c.lineTo(-r*.35,r);c.lineTo(-r,r);c.closePath();c.fill()}
 if(t.p){c.fillStyle=t.c1;c.beginPath();c.arc(0,0,r*.4,0,7);c.fill()}c.restore();c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1.200;c.beginPath();c.arc(0,0,q,0,7);c.stroke();
 c.fillStyle=t.tx;if(lb==='*'){c.beginPath();for(let k2=0;k2<10;k2++){const a=-Math.PI/2+k2*Math.PI/5,u=k2%2?r*.17:r*.39;c.lineTo(Math.cos(a)*u,Math.sin(a)*u)}c.closePath();c.fill()}else{c.font=`${r*.62}px Bungee, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(lb,0,r*.05)}
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=r*.1;c.lineCap='round';c.beginPath();c.arc(0,0,r*.84,Math.PI*1.080,Math.PI*1.480);c.stroke();return BV.spr[k]={o,m}}
function btDraw(c,g,pc,now){const s=BV.scale,d=BV.dpr;if(!BV.bg)BV.bg=btBack();c.setTransform(1,0,0,1,0,0);let sx=0,sy=0;if(BV.shake>now){const k=(BV.shake-now)/500*7*d;sx=(Math.random()-.5)*k;sy=(Math.random()-.5)*k}c.drawImage(BV.bg,sx,sy);c.setTransform(d,0,0,d,sx,sy);const P=btToScreen;
 const TA=btTeam(g.ta),TB=btTeam(g.tb),can=btCanShoot(),pul=.5+.5*Math.sin(now/260);
 const w=BV.trail.length;BV.trail.forEach(([x,y],i)=>{const[a,b]=P(x,y);c.fillStyle=`rgba(255,255,255,${i/w*.3})`;c.beginPath();c.arc(a,b,BF.RB*s*(i/w),0,7);c.fill()});
 let aim=null,v=null;if(BV.drag&&(v=btVec()))aim=btAim(g,BV.drag.i,v);
 for(let i=0;i<12;i++){if(!pc[i]||pc[i][0]<-900)continue;const T=i<6?TA:TB,r=(i%6===0?BF.RK:BF.R)*s;const[x,y]=P(pc[i][0],pc[i][1]);
  if(can&&!BV.drag&&btTeamOf(i)===g.pos){c.strokeStyle=`rgba(255,236,150,${.45+pul*.5})`;c.lineWidth=3;c.beginPath();c.arc(x,y,r+4+pul*2,0,7);c.stroke()}
  const q=btSprite(T,r,i%6===0?'G':i%6===3?'*':String(i%6===5?11:[0,2,4,0,7][i%6]));c.drawImage(q.o,x-q.m,y-q.m,q.m*2,q.m*2);
  if(g.yc[i]){c.fillStyle='#ffd400';c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1;c.fillRect(x+r*.55,y-r-3,r*.42,r*.6);c.strokeRect(x+r*.55,y-r-3,r*.42,r*.6)}}
 {const[x,y]=P(pc[12][0],pc[12][1]),r=BF.RB*s;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(x+2,y+3,r,0,7);c.fill();c.fillStyle='#fdfdf8';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.stroke();const rot=(pc[12][0]+pc[12][1])/26;c.fillStyle='#22262e';for(let k=0;k<5;k++){const a=rot+k*Math.PI*.4;c.beginPath();c.arc(x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68,r*.2,0,7);c.fill()}c.beginPath();c.arc(x,y,r*.3,0,7);c.fill()}
 if(aim){const p=pc[BV.drag.i],[x,y]=P(p[0],p[1]),[a,b]=P(aim.x,aim.y),foul=aim.hit!=null&&aim.hit<12&&btTeamOf(aim.hit)!==g.pos,ball=aim.hit===12,col=foul?'#ff5a4a':ball?'#fff27a':'rgba(255,255,255,.9)',r=aim.r*s;
  c.setLineDash([3,9]);c.lineCap='round';c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();c.setLineDash([]);c.lineWidth=2;c.beginPath();c.arc(a,b,r,0,7);c.stroke();
  if(ball){const[u,z]=P(pc[12][0],pc[12][1]),l=Math.hypot(u-a,z-b)||1,k=46*(.4+v.pw);c.lineWidth=4;c.beginPath();c.moveTo(u,z);c.lineTo(u+(u-a)/l*k,z+(z-b)/l*k);c.stroke()}
  if(foul){c.fillStyle='#ff5a4a';c.font='700 13px Figtree, sans-serif';c.textAlign='center';c.fillText('Falta!',a,b-r-8)}
  c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=8;c.beginPath();c.arc(x,y,r+10,0,7);c.stroke();c.strokeStyle=v.pw>.85?'#ff5a4a':v.pw>.5?'#ffb547':'#7bd389';c.lineWidth=6;c.beginPath();c.arc(x,y,r+10,-Math.PI/2,-Math.PI/2+v.pw*Math.PI*2);c.stroke()}
 BV.sparks=BV.sparks.filter(q=>now-q.t<260);for(const q of BV.sparks){const k=(now-q.t)/260,[x,y]=P(q.x,q.y);c.strokeStyle=`rgba(255,244,190,${1-k})`;c.lineWidth=2;for(let n=0;n<6;n++){const a=n*Math.PI/3+.3,r0=(5+k*16)*(.5+q.f),r1=r0+5;c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.stroke()}}}
function btHud(){const h=$('#bt-hud');const g=btG();if(!h||!g||!g.sc)return;if((BV.anim||(g.shot&&g.shot.n!==BV.shown))&&h.innerHTML)return;const TA=btTeam(g.ta),TB=btTeam(g.tb),me=btMySide(),T=g.pos?TB:TA;
 const loc=S.scr==='local',who=loc?(S.L.cfg.cpu?(g.pos===0?'Sua vez':'Vez da máquina'):`Vez ${btDo(T.n)}`):(me===g.pos?'Sua vez!':`Vez ${btDo(T.n)}`);
 const L=BV.flip?[TB,1]:[TA,0],R=BV.flip?[TA,0]:[TB,1],mine=loc?(!S.L.cfg.cpu||g.pos===0):me===g.pos;
 h.innerHTML=`<div class="led"><span class="${g.pos===L[1]?'on':''}">${btDisc(L[0])}<i>${L[0].s}</i></span><b>${g.sc[L[1]]}</b><u>×</u><b>${g.sc[R[1]]}</b><span class="r ${g.pos===R[1]?'on':''}"><i>${R[0].s}</i>${btDisc(R[0])}</span></div><div class="bt-st"><span class="bt-who ${mine?'me':''}">${esc(who)}</span><span class="tq" aria-label="Toque ${Math.min(g.tc+1,3)} de 3">${[0,1,2].map(i=>`<i class="${i<g.tc?'':'on'}"></i>`).join('')}toques</span>${g.end?timer(g.end,{beep:1}):`<span>Até ${g.gl} gols</span>`}</div>`;
 const tip=$('#bt-tip');if(tip){const t=mine?'Puxe um botão para trás e solte. A mira mostra o que ele vai acertar.':loc?'A máquina está pensando na jogada.':me===0||me===1?'Espere a sua vez.':'Você está na torcida.';if(tip.textContent!==t)tip.textContent=t}}
GAMES.botao={name:'Brasileirão de Botão',line:'Os 20 times da Série A 2026. Juiz, cartão e pênalti.',ppl:'2 jogadores (ou contra a máquina)',
 localHint:'Dois no mesmo celular ou contra a máquina',onlineHint:'Cada técnico no seu celular, a turma assiste',
 rules:'Cada técnico escolhe um time. Puxe o botão como um estilingue e chute. Acertou a bola, joga de novo (até 3 toques). Acertar o adversário antes da bola é falta, e o juiz pode dar cartão. Falta na própria área é pênalti.',
 cfg0:()=>({a:'flamengo',b:'palmeiras',fmt:'tempo',min:5,gl:3}),
 cfgUI(c,on){return btPick(c,on)+row('Partida',seg('fmt',[['tempo','Por tempo'],['gols','Por gols']],c.fmt,on))+
  (c.fmt==='tempo'?row('Duração',seg('min',[[3,'3 min'],[5,'5 min'],[8,'8 min'],[12,'12 min']],c.min,on)):row('Vence quem fizer',seg('gl',[[2,'2 gols'],[3,'3 gols'],[5,'5 gols']],c.gl,on)))},
 canStart(G){if(G.cfg.a===G.cfg.b)return 'Escolha dois times diferentes.';return G.players.length>=2?true:'Precisa de 2 pessoas para jogar online.'},
 init(G){return{ph:'pick',side:[null,null],ta:G.cfg.a,tb:G.cfg.b}},
 act(g,pid,a,G){const now=Date.now();
  if(a.k==='side'&&g.ph==='pick'&&(a.s===0||a.s===1)){if(g.side[a.s]&&g.side[a.s]!==pid)return;if(g.side[1-a.s]===pid)g.side[1-a.s]=null;g.side[a.s]=g.side[a.s]===pid?null:pid;
   if(g.side[0]&&g.side[1]){const side=g.side;Object.assign(g,btInit(G.cfg,now),{side})}return}
  if(a.k==='shot'&&g.ph==='play'&&g.side[g.pos]===pid&&a.n===g.n&&a.i>=0&&a.i<12)btShoot(g,a.i|0,+a.vx||0,+a.vy||0,now);
  if(a.k==='endg'&&pid===G.host&&g.ph==='play')g.ph='end'},
 tick(g,now){if(g.ph==='play'&&g.end&&now>=g.end){g.ph='end';btMsg(g,'fim','Fim de jogo!');return true}return false},
 live(){const g=btG();if(!g||!$('#bt-root'))return false;if(g.ph==='play'||(g.ph==='end'&&btPending(g))){btHud();return true}return false},
 onState(G){const g=G.g;if(g.ph==='play'||g.ph==='end'){if(this._m!==G.gn){this._m=G.gn;btReset()}if(g.shot&&g.shot.n!==BV.shown){if($('#bt-root'))btPlay(g);else BV.shown=g.shot.n}}},
 after(){if($('#bt-root')){const g=btG();const f=!!(S.scr!=='local'&&g&&g.side&&g.side[1]===ME.id);if(f!==BV.flip){BV.flip=f;BV.bg=null}btMount();btHud()}if($('#pen-cv'))penMount()},
 view(g,G,me){if(g.ph==='pick'){const TA=btTeam(g.ta),TB=btTeam(g.tb);return `<main class="btp"><h2 class="ttl">Quem é o técnico?</h2><p class="lead">Dois jogadores escolhem um lado. O resto da turma assiste no próprio celular.</p>
   <div class="btp-g">${[TA,TB].map((t,i)=>`<button class="btp-t ${g.side[i]?'on':''}" data-a="bt.side" data-v="${i}">${btDisc(t)}<b>${esc(t.n)}</b>${btStars(t.r)}<em>${g.side[i]?av(g.side[i],pname(G,g.side[i]),'sm')+esc(pname(G,g.side[i]))+(g.side[i]===me?' (você)':''):'Toque para jogar'}</em></button>`).join('')}</div></main>`}
  if(g.ph==='end'&&!($('#bt-root')&&btPending(g)))return btEnd(g,G);
  return btRoot(g)+(me===G.host?`<p class="c bt-x"><button class="btn ghost small" data-a="bt.endg">Encerrar partida</button></p>`:'')},
 lnew:()=>({ph:'setup',cfg:Object.assign({a:'flamengo',b:'palmeiras',fmt:'tempo',min:5,gl:3,cpu:2,mode:'amistoso'},LS.get('btCfg',{})),g:null,copa:null}),
 lresume(L){btReset();if(L.g&&L.g.shot)BV.shown=L.g.shot.n;if(L.g&&L.g.msg)BV.msgN=L.g.msg.n;if(L.pen)L.pen.an=null},
 lview(L){if(L.ph==='setup'){const copa=L.cfg.mode==='copa',c=L.cfg;return `<main class="btp setup">${cover('botao','Mais estrelas, chute mais forte. O botão com estrela é o craque.')}${row('Modo',seg('mode',[['amistoso','Amistoso'],['copa','Copa mata-mata']],c.mode))}${copa?`<p class="muted">Escolha o seu time. São quartas, semifinal e final contra a máquina, que melhora a cada fase.</p>`:row('Adversário',seg('cpu',[[0,'Um amigo'],[c.cpu||2,'A máquina']],c.cpu))+(c.cpu?row('Nível da máquina',seg('cpu',[[1,'Fácil'],[2,'Médio'],[3,'Difícil']],c.cpu)):'')}${this.cfgUI(c,true)}<button class="btn huge" data-a="bt.lgo" ${!copa&&c.a===c.b?'disabled':''}>${IC('play')}${copa?'Montar a Copa':'Bola rolando'}</button></main>`}
  if(L.ph==='copa')return btCopaView(L);if(L.ph==='pen')return penView(L);
  if(L.g.ph==='end'&&!($('#bt-root')&&btPending(L.g)))return btEnd(L.g);return btRoot(L.g)},
 ltick(now){const g=S.L&&S.L.g;if(g&&S.L.ph==='game'&&g.ph==='play'&&g.end&&now>=g.end&&!btBusy()){g.ph='end';btMsg(g,'fim','Fim de jogo!');Snd.crowd()}}};
function btStats(g){if(!g.st)return '';const r=(n,a,b)=>{const t=a+b,p=x=>t?Math.max(.03,x/t):.5;return `<li><b>${a}</b><span>${n}<i class="${t?'':'nil'}"><u style="flex-grow:${p(a)}"></u><u style="flex-grow:${p(b)}"></u></i></span><b>${b}</b></li>`};return `<ul class="bt-stats">${r('Chutes',g.st[0][0],g.st[1][0])}${r('Faltas',g.st[0][1],g.st[1][1])}${r('Cartões',g.st[0][2],g.st[1][2])}</ul>`}
function btEnd(g,G){const TA=btTeam(g.ta),TB=btTeam(g.tb),L=!G&&S.L,tie=g.sc[0]===g.sc[1],pen=L&&L.pen&&L.pen.w!=null?L.pen:null,wi=pen?pen.w:tie?-1:g.sc[0]>g.sc[1]?0:1;const copa=L&&L.copa,lost=L&&L.cfg.cpu&&wi===1;
 const t=wi<0?'Empate!':`${esc((wi?TB:TA).n)} venceu!`;
 return `<main class="btp" id="bt-end">${wi>=0&&!lost?winHead(t,pen?'Nos pênaltis!':'Fim de jogo',`<span class="bt-win">${btDisc(wi?TB:TA)}</span>`):`<h2 class="ttl c">${t}</h2>`}<div class="bt-final"><span>${btDisc(TA)}${esc(TA.n)}</span><b>${g.sc[0]} × ${g.sc[1]}</b><span>${btDisc(TB)}${esc(TB.n)}</span></div>${pen?`<p class="lead c">Pênaltis: ${penGoals(pen,0)} × ${penGoals(pen,1)}</p>`:''}${btStats(g)}
 ${G?endBtns(G):tie&&!pen?`<button class="btn huge" data-a="bt.pen">${IC('ball')}Decidir nos pênaltis</button>${copa?'':`<div class="row ends"><button class="btn ghost" data-a="bt.lgo">Revanche</button><button class="btn ghost" data-a="bt.lset">Trocar times</button></div>`}`:copa?`<button class="btn huge" data-a="bt.cnext">Continuar na Copa</button>`:`<div class="row ends"><button class="btn" data-a="bt.lgo">${IC('play')}Revanche</button><button class="btn ghost" data-a="bt.lset">Trocar times</button></div>`}</main>`}
ACT['bt.side']=v=>Net.send({k:'side',s:+v});ACT['bt.endg']=()=>{if(!S.be){S.be=1;toast('Toque de novo para encerrar a partida.');setTimeout(()=>S.be=0,3000);return}S.be=0;Net.send({k:'endg'})};
ACT['bt.lgo']=()=>{const L=S.L;LS.set('btCfg',{a:L.cfg.a,b:L.cfg.b,fmt:L.cfg.fmt,min:L.cfg.min,gl:L.cfg.gl,mode:L.cfg.mode,...(L.cfg.mode==='copa'?{}:{cpu:L.cfg.cpu})});if(L.cfg.mode==='copa'&&(!L.copa||L.copa.done)){L.copa=btCopaNew(L.cfg.a);L.ph='copa';L.g=null;L.pen=null;return App.render()}btKick(L,L.cfg)};
function btKick(L,cfg){L.g=btInit(cfg,Date.now());if(L.cfg.cpu)L.g.pos=0;L.pen=null;L.ph='game';btReset();Snd.whistle();App.render()}
ACT['bt.lset']=()=>{S.L.ph='setup';S.L.g=null;S.L.copa=null;S.L.pen=null;const o=LS.get('btCfg',{});if(o.b)S.L.cfg.b=o.b;if(o.cpu!=null)S.L.cfg.cpu=o.cpu;if(S.L.cfg.a===S.L.cfg.b)S.L.cfg.b=S.L.cfg.a==='palmeiras'?'flamengo':'palmeiras';App.render()};

/* ---- disputa de pênaltis: mira e goleiro em movimento, vale o tempo do toque ---- */
const PV={cv:null,raf:0};const penGoals=(p,t)=>p.k[t].filter(x=>x).length;
function penNew(){return{k:[[],[]],t:0,w:null,an:null,s:Date.now()}}
function penCheck(p){const a=penGoals(p,0),b=penGoals(p,1),na=p.k[0].length,nb=p.k[1].length;if(na<=5&&nb<=5){const ra=5-na,rb=5-nb;if(a>b+rb)return 0;if(b>a+ra)return 1;if(na===5&&nb===5&&a!==b)return a>b?0:1;return null}if(na===nb&&a!==b)return a>b?0:1;return null}
function penView(L){const p=L.pen,TA=btTeam(L.g.ta),TB=btTeam(L.g.tb),cpu=L.cfg.cpu,n=Math.max(5,p.k[0].length,p.k[1].length);const line=(T,i)=>`<div class="${p.t===i&&p.w==null?'on':''}">${btDisc(T)}<b>${T.s}</b><span>${Array.from({length:n},(_,k)=>`<i class="${p.k[i][k]===undefined?'':p.k[i][k]?'g':'x'}">${p.k[i][k]===undefined?'':IC(p.k[i][k]?'check':'x')}</i>`).join('')}</span><em>${penGoals(p,i)}</em></div>`;
 const def=cpu&&p.t===1,T=p.t?TB:TA;return `<main class="btp pen"><h2 class="ttl c">Pênaltis</h2><div class="pen-sc">${line(TA,0)}${line(TB,1)}</div><div class="pen-w" data-keep><canvas id="pen-cv" width="720" height="560" aria-label="Cobrança de pênalti"></canvas></div>
 ${p.w==null?`<button class="btn huge ${def?'alt':''}" data-a="pen.go" ${p.an?'disabled':''}>${def?`${IC('hand')}Defender`:`${IC('ball')}Chutar`}</button><p class="muted c">${def?'A máquina vai bater. Toque na hora em que o goleiro estiver no lugar certo.':`${esc(T.n)}: toque quando a mira estiver longe do goleiro.`}</p>`:`<button class="btn huge" data-a="pen.end">${esc((p.w?TB:TA).n)} venceu. Continuar</button>`}</main>`}
ACT['bt.pen']=()=>{const L=S.L;L.pen=penNew();L.ph='pen';Snd.whistle();App.render()};
ACT['pen.end']=()=>{S.L.ph='game';App.render(true)};
const penK=(p,now)=>360+150*Math.sin((now-p.s)/430),penA=(p,now)=>360+262*Math.sin((now-p.s)/610+1.2);
ACT['pen.go']=()=>{const L=S.L,p=L.pen,now=Date.now();if(!p||p.w!=null)return;if(L.cfg.cpu&&p.t===1){if(p.an&&p.an.cpu&&p.an.kx==null&&now<p.an.t+620){p.an.kx=penK(p,now);Snd.tap()}return}
 if(p.an)return;const x=penA(p,now),kx=penK(p,now),dv=[26,18,32,46][L.cfg.cpu||0],to=kx+Math.max(-dv,Math.min(dv,x-kx));penShoot(p,x,kx,to,now);App.render()};
function penShoot(p,x,kx,to,now){p.an={t:now,x,kx,to,hit:0};Snd.tone(140,.1,'triangle',1);vib(30)}
function penMount(){const cv=$('#pen-cv');if(!cv||cv===PV.cv)return;PV.cv=cv;const f=()=>{if(!document.body.contains(cv)){PV.cv=null;return}requestAnimationFrame(f);penFrame(cv.getContext('2d'))};f()}
function penFrame(c){const L=S.L;if(!L||!L.pen||!L.g)return;const p=L.pen,now=Date.now(),W=720,H=560,GX=130,GW=460,GY=92,GH=210;const KT=btTeam(p.t?L.g.tb:L.g.ta),GT=btTeam(p.t?L.g.ta:L.g.tb),cpuK=L.cfg.cpu&&p.t===1;
 if(p.w==null&&cpuK&&!p.an){if(!p.cw)p.cw=now+1100+Math.random()*1300;else if(now>p.cw){p.cw=0;const miss=Math.random()<.1,x=miss?(Math.random()<.5?96:624):175+Math.random()*370;p.an={t:now,x,kx:null,cpu:1};Snd.tone(140,.1,'triangle',1)}}
 const a=p.an,k=a?Math.min(1,(now-a.t)/650):0;let kx=a?(a.cpu?(a.kx==null?penK(p,now):a.kx+Math.max(-40,Math.min(40,a.x-a.kx))*Math.min(1,k*1.300)):a.kx+(a.to-a.kx)*Math.min(1,k*1.400)):penK(p,now);
 if(a&&k>=1&&!a.r){const inG=a.x>GX+14&&a.x<GX+GW-14,sv=Math.abs(a.x-kx)<52;a.fk=kx;a.r=!inG?'fora':sv?'pegou':'gol';a.e=now+1250;p.k[p.t].push(a.r==='gol'?1:0);if(a.r==='gol'){Snd.goal();Snd.crowd();fx('Gol!','ok',900)}else{Snd.bad();fx(a.r==='fora'?'Para fora!':'Defendeu!','bad',900)}vib(80);App.render()}
 if(a&&a.r){kx=a.fk;if(now>a.e){p.an=null;p.w=penCheck(p);if(p.w==null)p.t=1-p.t;p.s=now-Math.random()*3000;p.cw=0;App.render();return}}
 c.clearRect(0,0,W,H);c.fillStyle='#10251a';c.fillRect(0,0,W,300);const cols=['#c8102e','#f2c14e','#1f58b5','#f2f2f2','#f28c28'];for(let y=8;y<300;y+=20)for(let x=(y/20|0)%2*11;x<W;x+=22){const h=(x*7+y*13)%5;c.globalAlpha=.35;c.fillStyle=cols[h];c.beginPath();c.arc(x,y+(a&&a.r==='gol'?Math.sin(now/70+x)*4:0),7,0,7);c.fill()}c.globalAlpha=1;
 c.fillStyle='#2f8a4a';c.fillRect(0,300,W,260);c.fillStyle='#389a53';for(let i=0;i<4;i+=2)c.fillRect(0,300+i*65,W,65);
 c.fillStyle='rgba(8,20,12,.6)';c.fillRect(GX,GY,GW,GH);c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2;for(let i=1;i<16;i++){c.beginPath();c.moveTo(GX+i*GW/16,GY);c.lineTo(GX+i*GW/16,GY+GH);c.stroke()}for(let i=1;i<8;i++){c.beginPath();c.moveTo(GX,GY+i*GH/8);c.lineTo(GX+GW,GY+i*GH/8);c.stroke()}
 c.strokeStyle='#fdfdf8';c.lineWidth=14;c.lineJoin='round';c.beginPath();c.moveTo(GX,GY+GH);c.lineTo(GX,GY);c.lineTo(GX+GW,GY);c.lineTo(GX+GW,GY+GH);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(0,GY+GH);c.lineTo(W,GY+GH);c.stroke();
 const z=BV.dpr;BV.dpr=1;const G2=btSprite(GT,54,'G'),K2=btSprite(KT,40,'*');BV.dpr=z;c.drawImage(G2.o,kx-G2.m,238-G2.m);
 if(!a&&!cpuK&&p.w==null){const x=penA(p,now),y=190;c.strokeStyle='#fff27a';c.lineWidth=6;c.beginPath();c.arc(x,y,26,0,7);c.stroke();c.beginPath();c.moveTo(x-40,y);c.lineTo(x-14,y);c.moveTo(x+14,y);c.lineTo(x+40,y);c.moveTo(x,y-40);c.lineTo(x,y-14);c.moveTo(x,y+14);c.lineTo(x,y+40);c.stroke()}
 const e=1-Math.pow(1-k,2),bx=360+((a?a.x:360)-360)*e,by=470+(200-470)*e,br=26-9*e;const py=a?Math.min(486,520-Math.min(1,k*5)*34):520;c.drawImage(K2.o,300-K2.m+(a?Math.min(1,k*5)*34:0),py-K2.m+14);
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+4,Math.max(by,by+8),br,br*.8,0,0,7);c.fill();c.fillStyle='#fdfdf8';c.beginPath();c.arc(bx,by,br,0,7);c.fill();c.fillStyle='#22262e';const rt=k*14;c.beginPath();c.arc(bx,by,br*.3,0,7);c.fill();for(let i=0;i<5;i++){const q=rt+i*Math.PI*.4;c.beginPath();c.arc(bx+Math.cos(q)*br*.7,by+Math.sin(q)*br*.7,br*.19,0,7);c.fill()}}

/* ---- Copa: mata-mata de 8 times contra a máquina ---- */
const COPA_R=['Quartas de final','Semifinal','Final'];
function btCopaNew(my){const others=shuffle(BT_TEAMS.map(t=>t.id).filter(id=>id!==my)).slice(0,7);const T=[my,...others];const P=[];for(let i=0;i<8;i+=2)P.push({a:T[i],b:T[i+1],sa:null,sb:null,w:null,pen:''});return{R:[P],r:0,my,done:0,out:0,champ:0}}
function btSimMatch(m){const ra=btTeam(m.a).r,rb=btTeam(m.b).r;const ga=Math.max(0,Math.round(Math.random()*2+(ra-rb)*.4)),gb=Math.max(0,Math.round(Math.random()*2+(rb-ra)*.4));m.sa=ga;m.sb=gb;
 if(ga===gb){const pa=Math.random()<.5+(ra-rb)*.06;m.w=pa?m.a:m.b;m.pen=pa?'(pên.)':'';m.pb=pa?'':'(pên.)'}else m.w=ga>gb?m.a:m.b}
function btCopaView(L){const C=L.copa;const cur=C.R[C.r];const mine=cur&&cur.find(m=>m.a===C.my||m.b===C.my);
 const team=id=>{const t=btTeam(id);return `${btDisc(t)}<span class="tn">${esc(t.n)}</span>`};
 const head=C.champ?winHead(`${esc(btTeam(C.my).n)} campeão!`,'A taça é sua. Que campanha!',`<span class="bt-win">${btDisc(btTeam(C.my))}<span class="trophy">${IC('trophy')}</span></span>`):C.out?`<section class="winner lose"><h2>Fim da linha</h2><p>${esc(btTeam(C.my).n)} caiu ${['nas quartas','na semifinal','na final'][C.r]}.</p></section>`:`<h2 class="ttl c">${COPA_R[C.r]}</h2><div class="duel"><span>${btDisc(btTeam(C.my))}<b>${esc(btTeam(C.my).n)}</b></span><i>×</i><span>${btDisc(btTeam(mine.a===C.my?mine.b:mine.a))}<b>${esc(btTeam(mine.a===C.my?mine.b:mine.a).n)}</b></span></div><p class="muted c">Máquina no nível ${['fácil','médio','difícil'][Math.min(2,C.r)]}.</p>`;
 return `<main class="btp">${head}<div class="bracket">${C.R.map((P,r)=>`<section><h3>${COPA_R[r]}</h3>${P.map(m=>`<div class="mt ${m.a===C.my||m.b===C.my?'me':''}"><div class="${m.w===m.a?'w':''}">${team(m.a)}<b>${m.sa??''} ${m.pen||''}</b></div><div class="${m.w===m.b?'w':''}">${team(m.b)}<b>${m.sb??''} ${m.pb||''}</b></div></div>`).join('')}</section>`).join('')}</div>
 ${C.champ||C.out?`<div class="row"><button class="btn" data-a="bt.lgo">${IC('play')}Nova Copa</button><button class="btn ghost" data-a="bt.lset">Mudar de time</button></div>`:`<button class="btn huge" data-a="bt.cplay">${IC('play')}Jogar ${['as quartas','a semifinal','a final'][C.r]}</button>`}</main>`}
ACT['bt.cplay']=()=>{const L=S.L,C=L.copa,m=C.R[C.r].find(m=>m.a===C.my||m.b===C.my);L.cfg.cpu=Math.min(3,C.r+1);btKick(L,{...L.cfg,a:C.my,b:m.a===C.my?m.b:m.a})};
ACT['bt.cnext']=()=>{const L=S.L,C=L.copa,g=L.g,P=C.R[C.r];const m=P.find(m=>m.a===C.my||m.b===C.my);const meA=m.a===C.my,op=meA?m.b:m.a;
 m.sa=meA?g.sc[0]:g.sc[1];m.sb=meA?g.sc[1]:g.sc[0];if(g.sc[0]===g.sc[1]){m.w=L.pen&&L.pen.w===0?C.my:op;if(m.w===m.a)m.pen='(pên.)';else m.pb='(pên.)'}else m.w=g.sc[0]>g.sc[1]?C.my:op;L.pen=null;
 for(const x of P)if(x!==m)btSimMatch(x);
 if(m.w!==C.my){C.out=1;C.done=1}else if(C.r===2){C.champ=1;C.done=1}else{const W=P.map(x=>x.w);const N=[];for(let i=0;i<W.length;i+=2)N.push({a:W[i],b:W[i+1],sa:null,sb:null,w:null,pen:''});C.R.push(N);C.r++}
 L.g=null;L.ph='copa';App.render()};


/* ===================== INÍCIO ===================== */
function readInvite(){const m=/^#sala-([A-Za-z]{4})$/.exec(location.hash||'');if(m){S.joinCode=m[1].toUpperCase();S.invite=S.joinCode;try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}return true}return false}
readInvite();
addEventListener('hashchange',()=>{if(readInvite()&&!Net.role)App.render()});
App.render();
// recarregou a página no meio da sala? volta sozinho
{const was=SS.get('in',null);if(was&&!S.invite){if(was.r==='h'){const r=SS.get('hostG',null);if(r&&GAMES[r.game])Net.host(r.game,r)}else if(ME.name){S.joinCode=was.c;Net.join(was.c)}}}
// botão voltar do Android: primeiro avisa, depois sai do jogo (não fecha a página)
{let armed=false;const arm=()=>{if(!armed&&S.scr!=='home'){try{history.pushState({mg:1},'')}catch(e){}armed=true}};const r=App.render;App.render=function(f){const v=r.call(App,f);arm();return v};arm();
 addEventListener('popstate',()=>{armed=false;if(S.scr==='home')return;if(S.help){ACT.helpx();arm();return}const out=S.scr==='local'?ACT.lquit():ACT.oquit();if(!out)arm()})}
// tela acesa durante o jogo
{let lock=null;const on=async()=>{try{if(navigator.wakeLock&&document.visibilityState==='visible'&&!(lock&&!lock.released))lock=await navigator.wakeLock.request('screen')}catch(e){}};document.addEventListener('click',on);document.addEventListener('visibilitychange',on)}
if('serviceWorker'in navigator&&document.querySelector('meta[name=mg-server]')&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
